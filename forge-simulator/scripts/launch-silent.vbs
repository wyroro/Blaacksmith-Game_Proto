Set fso = CreateObject("Scripting.FileSystemObject")
Set WshShell = CreateObject("WScript.Shell")
scriptDir = fso.GetParentFolderName(WScript.ScriptFullName)
WshShell.CurrentDirectory = fso.GetParentFolderName(scriptDir)
WshShell.Run "node scripts\launch-game.mjs", 0, False
