// Small Windows/.NET Framework LAN server. Read-only www files, no remote API.
using System;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Threading;
using System.Collections.Generic;
class ContraHDLocalServer {
 static readonly string Root=Path.GetFullPath(Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"www"));
 static readonly Dictionary<string,string> Types=new Dictionary<string,string>{{".html","text/html; charset=utf-8"},{".js","text/javascript"},{".css","text/css"},{".json","application/json"},{".png","image/png"},{".webp","image/webp"},{".svg","image/svg+xml"},{".m4a","audio/mp4"},{".ogg","audio/ogg"},{".gz","application/gzip"},{".mp3","audio/mpeg"},{".webmanifest","application/manifest+json"}};
 static void Main(string[] args) {
  Console.OutputEncoding=Encoding.UTF8;int port=8766;
  if(args.Length>0 && (!int.TryParse(args[0],out port)||port<1024||port>65535)){Console.WriteLine("Port must be 1024..65535");return;}
  if(!File.Exists(Path.Combine(Root,"pc-app","index.html"))){Console.WriteLine("Missing www folder. Extract the complete ZIP.");Console.ReadLine();return;}
  TcpListener server=new TcpListener(IPAddress.Any,port);
  try {server.Start(32);}catch(Exception e){Console.WriteLine("Cannot listen: "+e.Message);Console.ReadLine();return;}
  Console.WriteLine("CONTRA HD v076 - iPhone / Android LAN play\nKeep this window open. Ctrl+C to stop.\nConnect phone and PC to the SAME Wi-Fi, then open Safari:");
  Console.WriteLine("PC test: http://127.0.0.1:"+port+"/pc-app/");
  foreach(IPAddress ip in Dns.GetHostAddresses(Dns.GetHostName()))if(ip.AddressFamily==AddressFamily.InterNetwork&&!IPAddress.IsLoopback(ip))Console.WriteLine("PHONE:   http://"+ip+":"+port+"/pc-app/");
  Console.WriteLine("No internet publishing or automatic firewall changes. Allow PRIVATE network access if Windows asks.\n");
  while(true){TcpClient c=server.AcceptTcpClient();ThreadPool.QueueUserWorkItem(delegate{Serve(c);});}
 }
 static void Reply(NetworkStream s,int code,string message){byte[] b=Encoding.UTF8.GetBytes(message);byte[] h=Encoding.ASCII.GetBytes("HTTP/1.1 "+code+" "+(code==404?"Not Found":"Forbidden")+"\r\nContent-Type: text/plain; charset=utf-8\r\nConnection: close\r\nContent-Length: "+b.Length+"\r\n\r\n");s.Write(h,0,h.Length);s.Write(b,0,b.Length);}
 static void Serve(TcpClient c){using(c){try{
  c.ReceiveTimeout=5000;c.SendTimeout=30000;NetworkStream s=c.GetStream();var data=new MemoryStream();int ch;while(data.Length<16384 && (ch=s.ReadByte())>=0){data.WriteByte((byte)ch);if(data.Length>=4){byte[] a=data.GetBuffer();long n=data.Length;if(a[n-4]==13&&a[n-3]==10&&a[n-2]==13&&a[n-1]==10)break;}}
  string[] first=Encoding.ASCII.GetString(data.ToArray()).Split('\n')[0].Trim().Split(' ');if(first.Length<2 || (first[0]!="GET"&&first[0]!="HEAD")){Reply(s,403,"Read-only server");return;}
  string relative=Uri.UnescapeDataString(first[1].Split('?')[0]);if(!relative.StartsWith("/")||relative.Contains("\\")||relative.Contains(":")){Reply(s,403,"Invalid path");return;}
  if(relative.EndsWith("/"))relative+="index.html";string f=Path.GetFullPath(Path.Combine(Root,relative.TrimStart('/').Replace('/',Path.DirectorySeparatorChar)));
  if(!f.StartsWith(Root+Path.DirectorySeparatorChar,StringComparison.OrdinalIgnoreCase)){Reply(s,403,"Invalid path");return;}
  if(!File.Exists(f)){Reply(s,404,"Not found");return;}string mime;if(!Types.TryGetValue(Path.GetExtension(f).ToLowerInvariant(),out mime))mime="application/octet-stream";
  using(FileStream stream=File.OpenRead(f)){byte[] head=Encoding.ASCII.GetBytes("HTTP/1.1 200 OK\r\nContent-Type: "+mime+"\r\nContent-Length: "+stream.Length+"\r\nCache-Control: no-cache\r\nX-Content-Type-Options: nosniff\r\nConnection: close\r\n\r\n");s.Write(head,0,head.Length);if(first[0]=="GET")stream.CopyTo(s,131072);}
 }catch(Exception){/* Interrupted phone requests are isolated to their connection. */}}}
}
