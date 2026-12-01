' Eski .doc fayllardı .docx'ke ótkeriw (tools/build-corpus.mjs ushın). Tek Windows + Microsoft Word.
'   cscript //nologo tools\doc2docx.vbs "<kitaplar papkası>"
' Papkadaǵı hár <at>.doc → <at>.converted.docx (bar bolsa ótkerip jiberiledi). Barlıq fayllar BIR Word sessiyasında
' ótkeriledi; qáte bolsa da Word aqırında bárqulla jabıladı (jasırın WINWORD.EXE qalmaydı). Makroslar óshirilgen.
Option Explicit
Dim w, fso, folder, f, d, outp, ok, bad, skipped
If WScript.Arguments.Count < 1 Then
  ' Shıǵıw xabarları inglisshe: cscript UTF-8 háriplerin buzadı.
  WScript.Echo "Usage: cscript //nologo tools\doc2docx.vbs ""<folder>"""
  WScript.Quit 2
End If
Set fso = CreateObject("Scripting.FileSystemObject")
folder = fso.GetAbsolutePathName(WScript.Arguments(0))
If Not fso.FolderExists(folder) Then
  WScript.Echo "Folder not found: " & folder
  WScript.Quit 2
End If
ok = 0 : bad = 0 : skipped = 0
On Error Resume Next
Set w = CreateObject("Word.Application")
If Err.Number <> 0 Then
  WScript.Echo "Cannot start Word: " & Err.Description
  WScript.Quit 2
End If
w.Visible = False
w.DisplayAlerts = 0          ' wdAlertsNone
w.AutomationSecurity = 3     ' msoAutomationSecurityForceDisable — makroslar islemeydi
For Each f In fso.GetFolder(folder).Files
  If LCase(fso.GetExtensionName(f.Name)) = "doc" And Left(f.Name, 2) <> "~$" Then
    outp = folder & "\" & fso.GetBaseName(f.Name) & ".converted.docx"
    If fso.FileExists(outp) Then
      skipped = skipped + 1
    Else
      Err.Clear
      ' Open(FileName, ConfirmConversions, ReadOnly, AddToRecentFiles, PasswordDocument) — parolli fayl dialog ashpaydı
      Set d = w.Documents.Open(f.Path, False, True, False, "x-no-password")
      If Err.Number <> 0 Then
        WScript.Echo "FAIL open " & f.Name & ": " & Err.Description
        bad = bad + 1
      Else
        d.SaveAs2 outp, 16   ' wdFormatDocumentDefault (.docx)
        If Err.Number <> 0 Then
          WScript.Echo "FAIL save " & f.Name & ": " & Err.Description
          bad = bad + 1
        Else
          WScript.Echo "OK " & f.Name
          ok = ok + 1
        End If
        d.Close False
      End If
      Err.Clear
      Set d = Nothing
    End If
  End If
Next
' «finally»: Word hár qashan jabıladı
Err.Clear
w.Quit 0
Set w = Nothing
WScript.Echo "converted " & ok & ", failed " & bad & ", already present " & skipped
If bad > 0 Then WScript.Quit 1
