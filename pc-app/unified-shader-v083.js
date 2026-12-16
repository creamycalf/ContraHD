/* Shared shader coordinates; no native-state writes. */
class SceneRenderer083 extends SceneRenderer080 {
 decorateWholeFragment(source){
  source=super.decorateWholeFragment(source);
  source=source.replace('varying vec2 uv;','varying vec2 uv;vec2 inputUV083(){return uv;}vec2 localUV083;uniform float wideWidth083,wideOffset083;vec4 stateAt083(vec2 at);\n#define uv localUV083\n');
  source=source.replace('void main(){','void main(){uv=inputUV083();if(wideWidth083>0.)uv.x=(uv.x*wideWidth083+wideOffset083)/256.;');
  source=source.replaceAll('texture2D(stateMap,','stateAt083(');
  source=source.replaceAll('texture2D(registration,','environmentAt083(');
  source+='\nvec4 environmentAt083(vec2 at){if(wideWidth083>0.)at.x=(at.x*256.-wideOffset083)/wideWidth083;return texture2D(registration,at);}\n';
  source=source.replace('vec4 stateAt083(vec2 at);','vec4 stateAt083(vec2 at);vec4 environmentAt083(vec2 at);');
  source=source.replace('   vec3 registered(','vec4 stateAt083(vec2 at){if(wideWidth083>0.)at.x=(at.x*256.-wideOffset083)/wideWidth083;return texture2D(stateMap,at); }\n   vec3 registered(');
  return source;
 }
}
