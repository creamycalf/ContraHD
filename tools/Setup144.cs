using System;
using System.IO;
using System.IO.Compression;
using System.IO.MemoryMappedFiles;
using System.Windows.Forms;
using System.Diagnostics;
using System.Reflection;
using System.Security.Cryptography;
class Setup {
 static string Destination(string value){
  string path=value.Trim().Trim('"');
  if(!Path.IsPathRooted(path)||path.StartsWith(@"\")||path.Length<3||path[2]!='\\')
   throw new IOException("请输入完整的本地路径，例如 D:\\Games\\ContraHD");
  path=Path.GetFullPath(path);
  if(path.Length<=Path.GetPathRoot(path).Length)throw new IOException("请选择磁盘中的子文件夹。");
  path=path.TrimEnd('\\','/');
  if(File.Exists(path)||(Directory.Exists(path)&&Directory.GetFileSystemEntries(path).Length!=0))
   throw new IOException("该位置已有文件，请选择空文件夹或新目录。");
  return path;
 }
 static string Choose(string dir){
  using(var form=new Form{Text="魂斗罗 HD  0.144",ClientSize=new System.Drawing.Size(550,156),
    StartPosition=FormStartPosition.CenterScreen,FormBorderStyle=FormBorderStyle.FixedDialog,
    MaximizeBox=false,MinimizeBox=false,AutoScaleMode=AutoScaleMode.Font}){
   var path=new TextBox{Text=dir,Left=20,Top=48,Width=420};
   var browse=new Button{Text="浏览…",Left=450,Top=45,Width=80,Height=27};
   var install=new Button{Text="安装",Left=360,Top=105,Height=30};
   var cancel=new Button{Text="取消",Left=455,Top=105,Height=30,DialogResult=DialogResult.Cancel};
   browse.Click+=delegate{
    using(var pick=new FolderBrowserDialog{Description="选择父目录，将自动添加 ContraHD 版本子目录",ShowNewFolderButton=true}){
     if(pick.ShowDialog(form)==DialogResult.OK)path.Text=Path.Combine(pick.SelectedPath,"ContraHD","0.144");
    }
   };
   install.Click+=delegate{
    try{dir=Destination(path.Text);form.DialogResult=DialogResult.OK;}
    catch(Exception e){MessageBox.Show(form,e.Message,"安装路径");}
   };
   form.Controls.AddRange(new Control[]{new Label{Text="安装位置（可直接编辑）",AutoSize=true,Left=20,Top=19},path,browse,install,cancel,
    new Label{Text="安装后会创建桌面快捷方式",AutoSize=true,Left=20,Top=113}});
   form.AcceptButton=install;form.CancelButton=cancel;
   return form.ShowDialog()==DialogResult.OK?dir:null;
  }
 }
 [STAThread] static int Main(string[] args){
  bool verify=args.Length==1 && args[0]=="--verify";
  string dir=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Programs","ContraHD","0.144");
  try{
   if(!verify){dir=Choose(dir);if(dir==null)return 0;}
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
      dir=Destination(dir);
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
   dynamic link=shell.CreateShortcut(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory),"魂斗罗 HD 0.144.lnk"));
   link.TargetPath=target;link.WorkingDirectory=dir;link.Save();
   if(MessageBox.Show("安装完成，现在启动？","魂斗罗 HD",MessageBoxButtons.YesNo)==DialogResult.Yes)Process.Start(target);
   return 0;
  }catch(Exception ex){if(!verify)MessageBox.Show(ex.Message,"安装失败");return 1;}
 }
}