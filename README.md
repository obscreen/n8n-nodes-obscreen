![Banner image](https://user-images.githubusercontent.com/10284570/173569848-c624317f-42b1-45a6-ab09-f0ea3c247648.png)

# n8n-nodes-obscreen

This is an n8n community node. It lets you use Obscreen API in your n8n workflows.

Obscreen is a cloud-based/self-hosted digital signage platform that allows you to manage your digital signage content and playlists.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/reference/license/) workflow automation platform.

[Installation](#installation)  
[Operations](#operations)  
[Credentials](#credentials)  
[Compatibility](#compatibility)  
[Usage](#usage)  
[Resources](#resources)  
[Version history](#version-history)  

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation.

## Operations

The node covers the whole API of Obscreen Studio.

| Resource | Operations |
|---|---|
| **Authentication** | Get, Update |
| **Broadcast** | Add Screens, Create, Delete, Duplicate, Get, Get Many, Get Screens, Get Video Wall, Get Working Hours, Identify Screens, Refresh Screens, Remove Screen, Reset Video Wall, Reset Working Hours, Set Video Wall, Set Working Hours, Update |
| **Client** | Delete, Get, Get Many, Identify, Refresh, Update |
| **Content** | Create, Create From Template, Delete, Delete Many, Get, Get Location, Get Many, Get Stream State, Get Templates, Get Type, Get Types, Get Widget Parameters, Move Many, Update |
| **Content Folder** | Create, Delete, Get, Get Many, Move Folder, Move Many Content Folder, Update |
| **License** | Delete, Get, Synchronize, Update |
| **Map Zone** | Create, Delete, Get Many, Update |
| **Notification** | Create, Delete, Duplicate, Get, Get Many, Update |
| **Playlist** | Create, Create Starter, Delete, Duplicate, Get, Get Many, Get Playlist Notifications, Get Playlist Slides, Update |
| **Plugin** | Get, Get Many, Update |
| **Process** | Refresh Player |
| **Profile** | Get, Update |
| **Screen** | Create, Delete, Get, Get Browsers, Get Device Settings, Get Many, Get Working Hours, Identify, Move Many, Pair, Refresh, Refresh All, Reset Working Hours, Save Browser as Screen, Send Command, Set Working Hours, Update, Update Clock, Update Device Setting |
| **Screen Folder** | Create, Delete, Get, Get Many, Get by Path, Update |
| **Search** | Search Objects, Search Places |
| **Setting** | Delete File, Get Many, Set File, Update |
| **Single Sign-On** | Delete, Get Many, Test, Update |
| **Slide** | Create, Delete, Duplicate, Get, Get Many, Update, Update Fields, Update Many, Update Positions |
| **System** | Get, Get Live Streaming State, Reset Start Counter, Restart, Restart Live Streaming, Update |
| **Team** | Add Users, Create, Delete, Duplicate, Get, Get Many, Remove User, Update |
| **User** | Create, Delete, Get, Get Many, Move Many, Update |
| **User Folder** | Create, Delete, Get, Get Many, Get by Path, Update |
| **Workspace** | Add User, Create, Delete, Get, Get Current, Get Many, Get Users, Remove User, Update |

## Credentials

To use this node, you need to authenticate with your Obscreen Instance. You will need:

1. An Obscreen Instance with the Core API plugin enabled (Premium feature)
1. Your Obscreen Instance URL
2. Your Obscreen API Key (you can get it from any user's security settings)

**Optional Security Note**: You can configure your instance to permit unauthenticated access to the API. If you do so, you can set a random value as the API Key.

## Compatibility

This node is compatible with n8n version 0.150.0 and above. It has been tested with n8n 1.113.

Version 2 needs an Obscreen Studio newer than 2026.12.56, whose API was renamed. Keep version 1.1.3 for the earlier ones.

## Usage

This node allows you to manage your Obscreen Instance using the Core API plugin. Everything the Studio administers is there: contents, playlists, slides, notifications, screens, broadcasts, working hours, users, settings and more.

- The user of the API key needs the role each operation asks for, as in the Studio: a **Content Manager** can't reach the screens, for example.
- **Options > Workspace** runs an operation in another workspace than the default one.
- A field left out of **Additional Fields** or **Update Fields** keeps its value. Added and left blank, it is cleared.

## Development

Most operations are generated from the API schema of Obscreen Studio. After a change of the API, run:

```bash
npm run generate -- ../obscreen-studio/resources/api/schema.json
```

It fails when an operation of the API has no place in the node: add it to `scripts/generate-operations.js`, then run it again.

To develop this node, you can use the following commands:

```bash
npm install
npm link
npm run dev
```
In a separate terminal, run the following command to start the n8n server:

Locate the n8n directory and run the following 
( Note: to locate the .n8n directory - when starting the server `n8n start` look for the message: "User settings loaded from: ..." ) 

command:
```bash
cd .n8n
# ensure the custom folder is in the .n8n directory with npm initialised
mkdir custom    
cd custom 
npm init
npm link @n8n-nodes-obscreen
npm start
```


## Resources

* [n8n community nodes documentation](https://docs.n8n.io/integrations/community-nodes/)
* [Obscreen documentation](https://docs.obscreen.com/)

## Version history

### 2.0.0
- Needs an Obscreen Studio newer than 2026.12.56, whose API was renamed
- Cover the whole API: screens, broadcasts, working hours, video walls, notifications, clients, map zones, workspaces, users, teams, settings, plugins, single sign-on, license, system, profile and search
- Add every field of the contents, content folders and playlists, and cron scheduling for the regular slides
- Pick the workspace to work in
- Send the file of the PDF, Excel and HTML contents
- Run each operation once per input item, instead of once per item for each item
- Get Many on content folders gives one item per folder
- Show the reason the API gives when it refuses a request

### 1.1.3
- Use obscreen.com for the default instance URL and documentation links

### 1.1.2
- Using new duration mode for create and update slide objects

### 1.1.1
- Add missing icon on credentials

### 1.1.0
- Ready for n8n verification process

### 1.0.4
- Add get folder by path

### 1.0.3
- Fix create for content object

### 1.0.2
- Edit readme

### 1.0.1
- Add license
- Add readme
- Fix create for slide object

### 1.0.0
- Initial release of the Obscreen node.
