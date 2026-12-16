using System;
using System.IO;
using System.IO.Compression;
using System.IO.MemoryMappedFiles;
using System.Windows.Forms;
using System.Diagnostics;
using System.Reflection;
using System.Security.Cryptography;
class Setup {
 [STAThread] static int Main(string[] args){
  bool verify=args.Length==1 && args[0]=="--verify";
  string dir=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Programs","ContraHD","0.135");
  try{
   if(!verify && MessageBox.Show("安装到 "+dir+" 并创建桌面快捷方式？\n首次运行需要自行选择日版 .nes 文件。","魂斗罗 HD  0.135",MessageBoxButtons.OKCancel)!=DialogResult.OK)return 0;
   string exe=Assembly.GetExecutingAssembly().Location;
   using(var file=File.OpenRead(exe))
   using(var br=new BinaryReader(file)){
    file.Position=file.Length-40;
    long len=br.ReadInt64();
    string expected=BitConverter.ToString(br.ReadBytes(32));
    using(var map=MemoryMappedFile.CreateFromFile(file,null,0,MemoryMappedFileAccess.Read,HandleInheritability.None,true))
    using(var stream=map.CreateViewStream(file.Length-40-len,len,MemoryMappedFileAccess.Read)){
     using(var sha=SHA256.Create()) if(BitConverter.ToString(sha.ComputeHash(stream))!=expected)throw new InvalidDataException();
     stream.Position=0;
     using(var zip=new ZipArchive(stream,ZipArchiveMode.Read)){
      if(zip.GetEntry("ContraHD.exe")==null)throw new InvalidDataException();
      if(verify)return 0;
      if(Directory.Exists(dir))throw new IOException("该版本目录已存在，请先检查 "+dir);
      var bar=new ProgressBar(){Dock=DockStyle.Fill,Maximum=zip.Entries.Count};
      var dialog=new Form(){Text="正在安装魂斗罗 HD",Width=450,Height=82,ControlBox=false,StartPosition=FormStartPosition.CenterScreen};
      dialog.Controls.Add(bar);dialog.Show();
      foreach(var e in zip.Entries){
       string path=Path.GetFullPath(Path.Combine(dir,e.FullName));
       if(!path.StartsWith(dir+Path.DirectorySeparatorChar,StringComparison.OrdinalIgnoreCase))throw new InvalidDataException();
       Directory.CreateDirectory(Path.GetDirectoryName(path));
       e.ExtractToFile(path,false);bar.Value++;Application.DoEvents();
      }
      dialog.Close();
     }
    }
   }
   string target=Path.Combine(dir,"ContraHD.exe");
   dynamic shell=Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell"));
   dynamic link=shell.CreateShortcut(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory),"魂斗罗 HD 0.135.lnk"));
   link.TargetPath=target;link.WorkingDirectory=dir;link.Save();
   if(MessageBox.Show("安装完成，现在启动？","魂斗罗 HD",MessageBoxButtons.YesNo)==DialogResult.Yes)Process.Start(target);
   return 0;
  }catch(Exception ex){if(!verify)MessageBox.Show(ex.Message,"安装失败");return 1;}
 }
}