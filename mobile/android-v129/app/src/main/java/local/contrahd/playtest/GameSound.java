package local.contrahd.playtest;

import android.content.res.AssetFileDescriptor;
import android.content.res.AssetManager;
import android.media.*;
import android.os.*;
import android.webkit.JavascriptInterface;
import android.util.Base64;

// All decoding and output happen off the UI thread. Only local game tracks.
final class GameSound {
    private final AssetManager assets;
    private final HandlerThread thread = new HandlerThread("GameSound", android.os.Process.THREAD_PRIORITY_AUDIO);
    private final Handler handler;
    private final AudioAttributes attrs = new AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_GAME).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build();
    private MediaPlayer player;
    private float trim=1;
    @JavascriptInterface public void volume(float v){handler.post(()->{if(player!=null)player.setVolume(v*trim,v*trim);});}
    private AudioTrack pcm;
    private volatile boolean active = true;
    private volatile String status = "就绪";
    GameSound(AssetManager a) {
        assets=a;
        thread.start();
        handler=new Handler(thread.getLooper());
    }
    private void releaseMusic() {
        if(player!=null){ player.release(); player=null; }
    }
    @JavascriptInterface public String status(){return status;}
    @JavascriptInterface public void stop(){handler.post(this::releaseMusic);}
    @JavascriptInterface public void play(String name,int start,int loop,float gain){
        if(!active || !name.matches("[a-z0-9-]{1,40}"))return;
        handler.post(()->{
            releaseMusic();
            if(!active)return;
            status="加载中";
            String dir=name.equals("title")?"v060-music":"v058-music";
            try(AssetFileDescriptor fd=assets.openFd("www/art/"+dir+"/"+name+".m4a")){
                MediaPlayer p=new MediaPlayer();
                player=p;
                p.setAudioAttributes(attrs);
                p.setDataSource(fd.getFileDescriptor(),fd.getStartOffset(),fd.getLength());
                trim=name.startsWith("title")?0.48f:0.70f;
                p.setVolume(gain,gain);
                p.setOnErrorListener((mp,w,e)->{
                    if(player==mp){status="播放失败 "+w;releaseMusic();}
                    return true;
                });
                p.setOnPreparedListener(mp->{
                    if(mp!=player||!active)return;
                    if(start>0)mp.seekTo(start);
                    mp.start();
                    status="正在播放";
                });
                p.setOnCompletionListener(mp->{
                    if(mp!=player)return;
                    if(loop>=0&&active){mp.seekTo(loop);mp.start();}
                    else {status="播放完成";releaseMusic();}
                });
                p.prepareAsync();
            } catch(Exception e){status="加载失败";releaseMusic();android.util.Log.e("GameSound",name,e);}
        });
    }
    @JavascriptInterface public void samples(String data,int rate){
        if(!active||data.length()>32768||rate<8000||rate>96000)return;
        handler.post(()->{
            if(!active)return;
            try{
                if(pcm==null){
                    int mono=AudioFormat.CHANNEL_OUT_MONO,fmt=AudioFormat.ENCODING_PCM_16BIT;
                    pcm=new AudioTrack.Builder().setAudioAttributes(attrs)
                        .setAudioFormat(new AudioFormat.Builder().setSampleRate(rate).setEncoding(fmt).setChannelMask(mono).build())
                        .setBufferSizeInBytes(Math.max(rate/6,AudioTrack.getMinBufferSize(rate,mono,fmt))).build();
                    pcm.play();
                }
                byte[] b=Base64.decode(data,Base64.DEFAULT);
                pcm.write(b,0,b.length,AudioTrack.WRITE_NON_BLOCKING);
            }catch(Exception e){android.util.Log.e("GameSound","PCM",e);}
        });
    }
    void pause(){
        active=false;
        handler.post(()->{releaseMusic();if(pcm!=null){pcm.release();pcm=null;}});
    }
    void resume(){active=true;}
    void close(){pause();thread.quitSafely();}
}

