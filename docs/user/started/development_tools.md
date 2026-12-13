
# Configure your development tool

We support most popular options. We strongly recommend using containers to run
and debug your apps but local compilation and debugging is also supported.
We provide a Docker file in the project template to use as a start and a
dev container for VSCode.

## Visual Studio

To deploy a compiled app to the Home Assistant add-on, right-click your project
in **Solution Explorer**, select **Publish**, and create a **Folder** profile.

| Setting | Value for NetDaemon V7 |
| --- | --- |
| Configuration | `Release` |
| Target framework | `net11.0` |
| Deployment mode | Framework-dependent |
| Target location | `./publish` |

Publish the project and copy the **contents** of the output folder to
`/config/netdaemon7` on your Home Assistant host. You can use the
[Samba share add-on](https://github.com/home-assistant/addons/blob/52bafd68185080e9b1a1d6b6c501ab96705d73f9/samba/DOCS.md)
to transfer the files. Set [Application assembly](upgrade_to_v7.md#home-assistant-add-on)
to your app's entry DLL and restart the add-on.

## Visual Studio Code

Dev Containers are the preferred way to develop your apps.
This also requires Docker to be installed. You can also
develop and debug directly on your dev machine without Docker.

1. Install [Remote Development extension](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.vscode-remote-extensionpack)
in VS Code if you have not already.
2. Open folder, the newly cloned template
3. Run task: `Dev Containers: Open Folder in Container...`. Wait until it fully opened

## JetBrains Rider

Just as with Visual Studio it is ready to go for local compile
and debugging of your apps.

Rider supports debugging of containerized ASP.Net Core apps from version 2018.2.

Open the netdaemon_app folder in Rider and it should be able to build
the projects immediately. A default execute and debug profile will be
created however these will be executed as local processes. The preferred
way to develop your app is to use a container, which requires Docker to be installed.
To configure a container, perform the following steps:

1. Locate `Dockerfile` in the Solution Explorer window
2. Right click and select `Debug Dockerfile`
3. This will create a new profile called "DOCKERFILE"
4. To view progress, located "Docker" in the "Services" tab and double-click it
5. Like all container apps, the first build may take a few minutes - watch the progress in the "Services / Docker" tab

Ensure that the "DOCKERFILE" profile is selected in the toolbar and then `Run` and `Debug` will execute within the container.

## Studio Code Server Addon

### Setup

1. In Home Assistant go to Configurations -> Add-ons, Backups &
Supervisor -> Add-on Store -> Menu -> Repositories
2. Add the repository: [https://github.com/hassio-addons/repository](https://github.com/hassio-addons/repository)
3. Install the `Studio Code Server Addon` (a0d7b954_vscode)
4. In the add-on configuration Tab add the following config:

   ```yaml
   init_commands:
     - >-
       wget
       https://packages.microsoft.com/config/debian/12/packages-microsoft-prod.deb
       -O packages-microsoft-prod.deb
     - dpkg -i packages-microsoft-prod.deb
     - rm packages-microsoft-prod.deb
     - apt-get update
     - apt-get install -y apt-transport-https
     - apt-get update
     - apt-get install -y dotnet-sdk-11.0
     - dotnet tool install -g NetDaemon.HassModel.CodeGen
   packages: []
   log_level: info
   config_path: /
   ```
   --> The part in the `init_commands` will install .NET SDK 11.0 only in the
   Studio Code Server add-on (Docker Container)
5. Now you can start the Studio Code Server add-on by going the
add-on information tab and pressing `OPEN WEB UI`.

HINTS:

- It is recommended to install the C# Extensions (ms-dotnettools.csharp) in Studio Code
Server to get Semantic Highlighting and IntelliSense.
- Open only the folder where the solution/project is located to ensure that the C#
Extension works properly.
