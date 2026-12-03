import Foundation
import WebKit

/// Bundle-only local origin. No sockets, remote downloads or opaque file:// origin.
final class LocalAssetsHandler: NSObject, WKURLSchemeHandler {
    private var active = Set<ObjectIdentifier>()
    private let root = Bundle.main.resourceURL!.appendingPathComponent("www", isDirectory: true).standardizedFileURL
    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        let id = ObjectIdentifier(task as AnyObject)
        active.insert(id) // WebKit invokes start/stop on the main thread.
        guard let url = task.request.url, url.scheme == "contrahd", url.host == "app" else {
            active.remove(id); task.didFailWithError(URLError(.unsupportedURL)); return
        }
        let relative = url.path.hasSuffix("/") ? url.path + "index.html" : url.path
        let file = root.appendingPathComponent(String(relative.drop(while: { $0 == "/" }))).standardizedFileURL
        guard file.path.hasPrefix(root.path + "/"), !relative.contains("\\") else {
            active.remove(id); task.didFailWithError(URLError(.noPermissionsToReadFile)); return
        }
        let types = ["html":"text/html", "js":"text/javascript", "css":"text/css", "json":"application/json", "png":"image/png", "webp":"image/webp", "jpg":"image/jpeg", "svg":"image/svg+xml", "m4a":"audio/mp4", "ogg":"audio/ogg", "gz":"application/gzip"]
        DispatchQueue.global(qos: .userInitiated).async { [weak self] in
            let result = Result { try Data(contentsOf: file, options: .mappedIfSafe) }
            DispatchQueue.main.async {
                guard let self = self, self.active.remove(id) != nil else { return }
                switch result {
                case .success(let data):
                    task.didReceive(URLResponse(url: url, mimeType: types[file.pathExtension] ?? "application/octet-stream", expectedContentLength: data.count, textEncodingName: ["html","css","js","json","svg"].contains(file.pathExtension) ? "utf-8" : nil))
                    task.didReceive(data); task.didFinish()
                case .failure(let error): task.didFailWithError(error)
                }
            }
        }
    }
    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {
        active.remove(ObjectIdentifier(task as AnyObject))
    }
}
