using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Net;
using System.ServiceProcess;
using System.Windows.Forms;
using Microsoft.Win32;

sealed class Homepage : ServiceBase {
    const string NameId="OklaHomepage", Url="http://127.0.0.1:48778/";
    const string RunKey=@"Software\Microsoft\Windows\CurrentVersion\Run";
    Process worker;
    string dir;
    bool stopping;
    Homepage(){ ServiceName=NameId; CanShutdown=true; }
    string Launch(bool check){
        dir=Path.Combine(Environment.UserInteractive ? Path.GetTempPath() : Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),NameId,Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(dir);
        foreach(string name in new[]{"node.exe","server.cjs"})
            using(var input=new GZipStream(typeof(Homepage).Assembly.GetManifestResourceStream(name),CompressionMode.Decompress))
            using(var output=new FileStream(Path.Combine(dir,name),FileMode.CreateNew))
                input.CopyTo(output);
        var start=new ProcessStartInfo(Path.Combine(dir,"node.exe"),"server.cjs"+(check?" --check":"")){
            WorkingDirectory=dir,CreateNoWindow=true,UseShellExecute=false,
            RedirectStandardInput=true,RedirectStandardOutput=true,RedirectStandardError=true
        };
        start.EnvironmentVariables.Remove("NODE_OPTIONS");
        worker=Process.Start(start);
        worker.BeginErrorReadLine();
        var ready=worker.StandardOutput.ReadLineAsync();
        int port;
        if(!ready.Wait(15000)||!int.TryParse(ready.Result,out port))
            throw new Exception("Cannot start the homepage. Check that port 48778 is free and the Visual C++ x64 runtime is installed.");
        return "http://127.0.0.1:"+port+"/";
    }
    void Cleanup(){
        stopping=true;
        if(worker!=null){
            if(!worker.HasExited){
                worker.StandardInput.Close();
                if(!worker.WaitForExit(3000)){worker.Kill();worker.WaitForExit();}
            }
            worker.Dispose();worker=null;
        }
        try{if(dir!=null)Directory.Delete(dir,true);}catch(IOException){}catch(UnauthorizedAccessException){}
    }
    protected override void OnStart(string[] args){
        RequestAdditionalTime(30000);
        try{
            Launch(false);
            worker.Exited+=(s,e)=>{if(!stopping){ExitCode=1067;Stop();}};
            worker.EnableRaisingEvents=true;
        }catch{Cleanup();throw;}
    }
    protected override void OnStop(){ Cleanup(); }
    protected override void OnShutdown(){ Cleanup(); }
    static void OpenPage(){Process.Start(new ProcessStartInfo(Url){UseShellExecute=true});}
    static string Command {get{return "\""+Application.ExecutablePath+"\" --startup";}}
    static bool Enabled(){
        return (string)Registry.GetValue(@"HKEY_CURRENT_USER\"+RunKey,NameId,null)==Command;
    }
    static Icon WeatherIcon(){
        using(var bitmap=new Bitmap(32,32)){
            using(var g=Graphics.FromImage(bitmap)){
                g.SmoothingMode=System.Drawing.Drawing2D.SmoothingMode.AntiAlias;
                g.FillEllipse(Brushes.MidnightBlue,0,0,32,32);
                g.FillEllipse(Brushes.Gold,13,4,14,14);
                g.FillEllipse(Brushes.White,5,15,12,10);
                g.FillEllipse(Brushes.White,10,10,14,15);
                g.FillEllipse(Brushes.White,16,15,11,10);
                g.FillRectangle(Brushes.White,10,20,12,5);
            }
            IntPtr handle=bitmap.GetHicon();
            try{return (Icon)Icon.FromHandle(handle).Clone();}
            finally{DestroyIcon(handle);}
        }
    }
    [System.Runtime.InteropServices.DllImport("user32.dll")]
    static extern bool DestroyIcon(IntPtr handle);
    void Desktop(bool quiet){
        using(var mutex=new System.Threading.Mutex(false,@"Local\OklaHomepageTray")){
            bool owns;
            try{owns=mutex.WaitOne(0);}catch(System.Threading.AbandonedMutexException){owns=true;}
            if(!owns){if(!quiet)OpenPage();return;}
            Launch(false);
            using(var icon=WeatherIcon()) using(var tray=new NotifyIcon())
            using(var menu=new ContextMenuStrip())
            using(var timer=new Timer()){
                tray.Icon=icon;
                tray.Text="OklaHomepage";
                tray.ContextMenuStrip=menu;
                tray.DoubleClick+=(s,e)=>OpenPage();
                menu.Items.Add("Open homepage",null,(s,e)=>OpenPage());
                var login=new ToolStripMenuItem("Start at login"){Checked=Enabled()};
                login.Click+=(s,e)=>{
                    try{
                        using(var key=Registry.CurrentUser.CreateSubKey(RunKey)){
                            if(Enabled())key.DeleteValue(NameId,false);
                            else key.SetValue(NameId,Command);
                        }
                        login.Checked=Enabled();
                    }catch(Exception ex){MessageBox.Show(ex.Message,NameId);}
                };
                menu.Items.Add(login);
                menu.Items.Add("Exit",null,(s,e)=>Application.Exit());
                timer.Interval=2000;
                timer.Tick+=(s,e)=>{if(worker.HasExited){timer.Stop();MessageBox.Show("The local server stopped. Restart OklaHomepage.",NameId);Application.Exit();}};
                timer.Start();
                tray.Visible=true;
                if(!quiet)OpenPage();
                Application.Run();
                tray.Visible=false;
            }
        }
    }
    [STAThread]
    static int Main(string[] args){
        string mode=args.Length==0?"":args[0];
        using(var app=new Homepage()){
            if(mode=="--service"){ServiceBase.Run(app);return 0;}
            try{
                if(mode=="--check"){
                    string url=app.Launch(true);
                    using(var web=new WebClient{Proxy=null}){
                        if(!web.DownloadString(url).Contains("/traffic")||web.DownloadString(url+"license").Length<100||web.DownloadString(url+"CREDITS.md").Length<100)return 2;
                        string json=web.DownloadString(url+"traffic");
                        return json.Contains("\"events\"")&&json.Contains("\"signDetail\"")?0:3;
                    }
                }
                Application.EnableVisualStyles();
                app.Desktop(mode=="--startup");
                return 0;
            }catch(Exception ex){
                if(mode!="--check") MessageBox.Show(ex.Message,NameId);
                return 1;
            }finally{app.Cleanup();}
        }
    }
}
