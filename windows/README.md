# OklaHomepage for Windows

## Desktop setup

1. Place OklaHomepage.exe in a permanent folder on Windows x64. If you have the source code, follow the build steps below first.
2. Double-click the file. It opens your default browser and runs in the notification area without a console. Look in the hidden icons menu for the sun and cloud.
3. Set your browser home page to http://127.0.0.1:48778/ and bookmark it.
4. Right-click the icon for **Open homepage**, **Start at login**, or **Exit**. Double-click the icon to reopen the page. Closing the browser leaves the server running.

Start at login is off by default. Enabling it adds an OklaHomepage entry to the current user's Windows Run key. It launches quietly without opening a tab. Turn it off before moving or deleting the executable. To update, exit the app and replace the file in place.

The app includes Node.js and extracts a private working copy for each run. It removes the files on normal exit. Windows needs .NET Framework 4.8 and the [Visual C++ x64 runtime](https://learn.microsoft.com/en-us/cpp/windows/latest-supported-vc-redist). The build is unsigned. Internet access is needed for live data. Settings are stored per browser profile at the local address. The server listens only on IPv4 loopback and is accessible to other users on this PC.

## Install as a Windows service

Choose this mode for automatic startup at boot, even before sign-in. The service runs as LocalService, without a tray icon or browser window. Both modes use port 48778. **Turn off Start at login and exit the tray app first.** Stop any older OklaHomepage console build too.

Open **Command Prompt as administrator** in the folder containing your trusted OklaHomepage.exe. Use the following commands in cmd.exe. Keep the installed copy under Program Files with its default permissions.

~~~bat
mkdir "%ProgramFiles%\OklaHomepage"
copy "OklaHomepage.exe" "%ProgramFiles%\OklaHomepage\OklaHomepage.exe"
sc.exe create OklaHomepage binPath= "\"%ProgramFiles%\OklaHomepage\OklaHomepage.exe\" --service" start= delayed-auto obj= "NT AUTHORITY\LocalService"
sc.exe start OklaHomepage
sc.exe query OklaHomepage
~~~

Wait for RUNNING, then open http://127.0.0.1:48778/ in your browser. Check http://127.0.0.1:48778/traffic for live JSON. Allow up to 20 seconds for the first request. If startup fails, check the executable path with sc.exe qc OklaHomepage, confirm port 48778 is free, and review Event Viewer under Windows Logs. The service needs outbound HTTPS and access to its own local application data directory.

### Update or remove the service

In an elevated Command Prompt, stop the service and wait for STOPPED.

~~~bat
sc.exe stop OklaHomepage
sc.exe query OklaHomepage
~~~

To update, replace the installed executable and run sc.exe start OklaHomepage. To uninstall, run the following command and then remove the installed copy from Program Files.

~~~bat
sc.exe delete OklaHomepage
~~~

See Microsoft's [service creation syntax](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/sc-create) and [service desktop isolation](https://learn.microsoft.com/en-us/windows/win32/services/interactive-services).

## Build from source

Use Windows x64 with Node.js 24 x64, Windows tar, and the .NET Framework 4.x C# compiler. From the repository root run the following in PowerShell.

~~~powershell
node build.cjs
node windows/build.cjs
$p = Start-Process .\OklaHomepage.exe -ArgumentList '--check' -PassThru -Wait
$p.ExitCode
~~~

The first command refreshes cameras, ZIP data and libraries. The second embeds the generated page, credits, Node runtime and its matching license. The check uses a temporary loopback port and exits. Code 0 indicates success, 1 indicates a startup or request error, 2 indicates a missing page or attribution asset, and 3 indicates missing traffic feeds.

Keep generated executables private because they embed provider player links. Rebuild when camera URLs change. See [credits](../CREDITS.md) and the runtime license at http://127.0.0.1:48778/license while running.
