Unicode true
!include "MUI2.nsh"
Name "Book Planner"
OutFile "dist/Book Planner Setup.exe"
RequestExecutionLevel user
InstallDir "$LOCALAPPDATA\Programs\Book Planner"
SetCompressor /SOLID lzma
!define MUI_ICON "build/icon.ico"
!define MUI_UNICON "build/icon.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\Book Planner.exe"
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
!define UK "Software\Microsoft\Windows\CurrentVersion\Uninstall\BookPlanner"
!macro CLOSED
  retry:
  IfFileExists "$INSTDIR\Book Planner.exe" 0 ok
  ClearErrors
  Delete "$INSTDIR\Book Planner.exe"
  IfErrors 0 ok
  MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "Book Planner is open. Close it, then choose Retry." IDRETRY retry
  Abort
  ok:
!macroend
Section
  !insertmacro CLOSED
  SetOutPath "$INSTDIR"
  File /r "dist/win-unpacked/*.*"
  WriteUninstaller "$INSTDIR\Uninstall Book Planner.exe"
  CreateShortcut "$DESKTOP\Book Planner.lnk" "$INSTDIR\Book Planner.exe"
  CreateShortcut "$SMPROGRAMS\Book Planner.lnk" "$INSTDIR\Book Planner.exe"
  WriteRegStr HKCU "${UK}" "DisplayName" "Book Planner"
  WriteRegStr HKCU "${UK}" "DisplayVersion" "2.3.1"
  WriteRegStr HKCU "${UK}" "DisplayIcon" "$INSTDIR\Book Planner.exe"
  WriteRegStr HKCU "${UK}" "UninstallString" '"$INSTDIR\Uninstall Book Planner.exe"'
SectionEnd
; Books live in Documents and are never touched here.
Section "Uninstall"
  !insertmacro CLOSED
  RMDir /r "$INSTDIR\resources"
  RMDir /r "$INSTDIR\locales"
  Delete "$INSTDIR\*.*"
  RMDir "$INSTDIR"
  Delete "$DESKTOP\Book Planner.lnk"
  Delete "$SMPROGRAMS\Book Planner.lnk"
  DeleteRegKey HKCU "${UK}"
SectionEnd
