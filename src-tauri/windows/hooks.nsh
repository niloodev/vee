; The shortcuts of the games go with Vee, but not when a new version takes its place. The installer then runs the uninstaller where it is, and Windows runs a copy of it from another folder.
!macro NSIS_HOOK_PREUNINSTALL
  ${If} $UpdateMode <> 1
  ${AndIf} $EXEDIR != $INSTDIR
    ExecWait '"$INSTDIR\${MAINBINARYNAME}.exe" --remove-shortcuts'
  ${EndIf}
!macroend
