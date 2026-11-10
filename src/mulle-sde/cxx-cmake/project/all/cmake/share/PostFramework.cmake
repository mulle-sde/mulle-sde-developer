### If you want to edit this, copy it from cmake/share to cmake. It will be
### picked up in preference over the one in cmake/share. And it will not get
### clobbered with the next upgrade.

#
# PostFramework.cmake
#
# Framework.cmake does not pin CXX_STANDARD, so without this hook a C++
# framework target keeps the compiler default instead of MULLE_CXX_STANDARD.
# PostFramework is included at the very end of Framework.cmake.
#
if( MULLE_TRACE_INCLUDE)
   message( STATUS "# Include \"${CMAKE_CURRENT_LIST_FILE}\"")
endif()

include( CXXStandard OPTIONAL)

if( COMMAND mulle_set_cxx_standard)
   mulle_set_cxx_standard( "${FRAMEWORK_NAME}")
endif()
