### If you want to edit this, copy it from cmake/share to cmake. It will be
### picked up in preference over the one in cmake/share. And it will not get
### clobbered with the next upgrade.

#
# CXXStandard.cmake
#    mulle-cmake pins CXX_STANDARD to 11 in Library.cmake and Executable.cmake
#    with set_target_properties, which overrides whatever the project asked
#    for. Framework.cmake pins nothing, so a framework would keep the compiler
#    default. PostLibrary.cmake, PostExecutable.cmake and PostFramework.cmake
#    include this file and call mulle_set_cxx_standard() at the end of those
#    include files, so the C++ standard can be chosen for every project type.
#
#    Selection order:
#       1. -DMULLE_CXX_STANDARD=<n> (or set() before the include)
#       2. -DCMAKE_CXX_STANDARD=<n>
#       3. environment MULLE_CXX_STANDARD (exported by mulle-sde/cxx)
#       4. 20
#
#    CMAKE_CXX_STANDARD has to win over the environment: the extension exports
#    MULLE_CXX_STANDARD="20" for every craft, so if the environment came
#    first, -DCMAKE_CXX_STANDARD would never be reachable.
#

if( MULLE_TRACE_INCLUDE)
   message( STATUS "# Include \"${CMAKE_CURRENT_LIST_FILE}\"")
endif()

if( NOT DEFINED MULLE_CXX_STANDARD)
   if( DEFINED CMAKE_CXX_STANDARD)
      set( MULLE_CXX_STANDARD "${CMAKE_CXX_STANDARD}")
   elseif( DEFINED ENV{MULLE_CXX_STANDARD})
      set( MULLE_CXX_STANDARD "$ENV{MULLE_CXX_STANDARD}")
   else()
      set( MULLE_CXX_STANDARD 20)
   endif()
endif()

message( STATUS "MULLE_CXX_STANDARD is ${MULLE_CXX_STANDARD}")


function( mulle_set_cxx_standard )
   foreach( _target IN LISTS ARGN)
      if( TARGET "${_target}")
         set_target_properties( "${_target}" PROPERTIES
            CXX_STANDARD "${MULLE_CXX_STANDARD}"
            CXX_STANDARD_REQUIRED ON
            CXX_EXTENSIONS OFF)
      endif()
   endforeach()
endfunction()
