# ATT Modem for Project Homepage

This optional Chrome and Edge extension reads a BGW320 gateway on your home network. The dashboard works without it. Use the Ver.02 dashboard until the changes reach GitHub Pages.

1. Extract the ZIP to a permanent folder.
2. Open chrome://extensions or edge://extensions and enable Developer mode.
3. Choose Load unpacked and select the extension folder containing manifest.json.
4. For a downloaded dashboard, enable Allow access to file URLs under extension Details. Keep the file named Ver.02.html or index.html. Only open trusted dashboard files. File access is unnecessary for the project GitHub Pages site.
5. Open or reload the dashboard. Choose + Add widget, ATT Modem, then Add. Allow local network access if prompted and you trust the extension.

The extension reads system information, broadband statistics, fiber status and device counts from http://192.168.1.254 while the dashboard tab is active and the widget is enabled. It uses read-only requests without login credentials. It keeps samples in memory and sends no readings to external services. Removing the widget stops polling. Disable or remove the extension in the browser to revoke access.

Traffic rates need two samples about a minute apart. WAN link speed is the physical link rate. Your internet plan and current throughput can differ. Missing fields may indicate a different firmware layout. If the gateway is unreachable, check that you are on your home network and can open the gateway address.
