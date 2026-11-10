### If you want to edit this, copy it from cmake/share to cmake. It will be
### picked up in preference over the one in cmake/share. And it will not get
### clobbered with the next upgrade.

#
# PostLibrary.cmake
#
# Library.cmake includes PostLibrary OPTIONAL at its very end, after all
# targets (stage 1, stage 2 and the link target) have been created. Undo the
# `CXX_STANDARD 11` that Library.cmake pins to them.
#
if( MULLE_TRACE_INCLUDE)
   message( STATUS "# Include \"${CMAKE_CURRENT_LIST_FILE}\"")
endif()

include( CXXStandard OPTIONAL)

if( COMMAND mulle_set_cxx_standard)
   mulle_set_cxx_standard( "${LIBRARY_COMPILE_TARGET}"
                           "${LIBRARY_LINK_TARGET}"
                           "${LIBRARY_NAME}"
                           "_1_${LIBRARY_NAME}"
                           "_2_${LIBRARY_NAME}")
endif()
