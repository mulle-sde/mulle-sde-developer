### If you want to edit this, copy it from cmake/share to cmake. It will be
### picked up in preference over the one in cmake/share. And it will not get
### clobbered with the next upgrade.

#
# PostExecutable.cmake
#
# Executable.cmake includes PostExecutable OPTIONAL at its very end, after
# all targets have been created. That is the only hook that runs late enough
# to undo the `CXX_STANDARD 11` that Executable.cmake pins to its targets.
#
if( MULLE_TRACE_INCLUDE)
   message( STATUS "# Include \"${CMAKE_CURRENT_LIST_FILE}\"")
endif()

include( CXXStandard OPTIONAL)

if( COMMAND mulle_set_cxx_standard)
   mulle_set_cxx_standard( "${EXECUTABLE_COMPILE_TARGET}"
                           "${EXECUTABLE_LINK_TARGET}"
                           "${EXECUTABLE_NAME}")
endif()
