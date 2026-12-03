const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('desktop',{fullscreen:()=>ipcRenderer.invoke('fullscreen'),save:state=>ipcRenderer.invoke('save-state',state),load:()=>ipcRenderer.invoke('load-state'),capture:name=>ipcRenderer.invoke('capture',name),frame:(name,png)=>ipcRenderer.invoke('qa-frame',name,png)});
