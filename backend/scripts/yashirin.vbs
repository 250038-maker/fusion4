' Saytni oynasiz (fonda) ishga tushiradi. Kompyuter yonganda shu fayl ishlaydi.
Set fso = CreateObject("Scripting.FileSystemObject")
script = fso.BuildPath(fso.GetParentFolderName(WScript.ScriptFullName), "doimiy.js")
CreateObject("WScript.Shell").Run "node """ & script & """", 0, False
