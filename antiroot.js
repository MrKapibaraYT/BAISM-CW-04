function hookAll() {
    Java.perform(function () {
        try {
            var RootDetector = Java.use("com.mobilesec.lab.RootDetector");
            var Networking = Java.use("com.mobilesec.lab.Networking");
            var TextView = Java.use("android.widget.TextView");
            var View = Java.use("android.view.View");
            var ImageView = Java.use("android.widget.ImageView");

            RootDetector.isDeviceRooted.implementation = function () {
                console.log("[*] Bypassing root detector");
                return false;
            };

            Networking.prepareUrlToSendDataToSecureServer.implementation = function () {
                console.log("[*] Replacing URL");
                return "https://example.com";
            };

            var origSetText = TextView.setText.overload("java.lang.CharSequence");
            origSetText.implementation = function (cs) {
                origSetText.call(this, cs);
                if (cs && cs.toString() === "Wygląda jak bezpieczne środowisko") {
                    var ctx = this.getContext();
                    var rootView = this.getRootView();
                    if (ctx && rootView && ctx.getPackageName() === "com.mobilesec.lab") {
                        var imgId = ctx.getResources().getIdentifier("image", "id", "com.mobilesec.lab");
                        if (imgId !== 0) {
                            var img = Java.cast(rootView.findViewById(imgId), ImageView);
                            img.setVisibility(View.VISIBLE.value);
                            console.log("[*] Showing image");
                        }
                    }
                }
            };

            console.log("[+] All hooks installed successfully");
        } catch (e) {
            // Classes not loaded by the app's classloader yet - retry shortly
            console.log("[-] Classes not ready yet (" + e.message + "), retrying in 300ms...");
            setTimeout(hookAll, 300);
        }
    });
}

setImmediate(hookAll);