; Murshid installer — branded welcome/finish copy and header.
; Every define is guarded because electron-builder's template may set it too.

!ifndef MUI_HEADERIMAGE
  !define MUI_HEADERIMAGE
!endif
!ifndef MUI_HEADERIMAGE_RIGHT
  !define MUI_HEADERIMAGE_RIGHT
!endif
!ifndef MUI_ABORTWARNING
  !define MUI_ABORTWARNING
!endif

!ifndef MUI_WELCOMEPAGE_TITLE
  !define MUI_WELCOMEPAGE_TITLE "تثبيت تطبيق مرشد"
!endif
!ifndef MUI_WELCOMEPAGE_TEXT
  !define MUI_WELCOMEPAGE_TEXT "مرحبًا بك في معالج تثبيت تطبيق مرشد — تطبيق المرشد التربوي.$\r$\n$\r$\nسيتم تثبيت البرنامج على جهازك مع الاحتفاظ ببياناتك الحالية.$\r$\n$\r$\n• سجلات الإرشاد التربوي والطباعة$\r$\n• إدارة الطلبة والمتابعة$\r$\n• المهام والتذكيرات والتقارير$\r$\n$\r$\nاضغط «التالي» للمتابعة، أو «إلغاء» للخروج."
!endif

!ifndef MUI_FINISHPAGE_TITLE
  !define MUI_FINISHPAGE_TITLE "اكتمل تثبيت مرشد"
!endif
!ifndef MUI_FINISHPAGE_TEXT
  !define MUI_FINISHPAGE_TEXT "تم تثبيت تطبيق مرشد بنجاح على جهازك.$\r$\n$\r$\nيمكنك تشغيل التطبيق الآن والبدء بإدارة سجلاتك. تبقى بياناتك محفوظة على جهازك."
!endif

; Show the branded welcome page before the license.
!macro customWelcomePage
  !insertmacro MUI_PAGE_WELCOME
!macroend
