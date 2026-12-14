#
# You rarely need to edit this file. To add or remove files in your
# project edit the "src" folders contents and run `mulle-sde reflect`
#
#
# A convenient way to add a new source file is:
#    mulle-sde add src/foo.<|PROJECT_EXTENSION|>
#
cmake_minimum_required( VERSION 3.30...99.99)

project( <|PROJECT_NAME|> VERSION 0.0.1 LANGUAGES <|PROJECT_UPCASE_LANGUAGE|>)

set( MULLE_PROJECT_TYPE "Framework")


# if use embedded project with symlinks and you want to distribute their
# headers you probably need to turn this on
SET( RESOLVE_INSTALLABLE_HEADER_SYMLINKS OFF CACHE BOOL "Copy headers as files")


### mulle-sde environment

set( MULLE_SDE_REFLECT_DIR "reflect")

if( NOT MULLE_SOURCETREE_CONFIG_NAME)
   set( MULLE_SOURCETREE_CONFIG_NAME "$ENV{MULLE_SOURCETREE_CONFIG_NAME}")
endif()
if( MULLE_SOURCETREE_CONFIG_NAME)
   set( MULLE_SDE_REFLECT_DIR "reflect.${MULLE_SOURCETREE_CONFIG_NAME}")
endif()

# add cmake module paths to search path
list( INSERT CMAKE_MODULE_PATH 0 "${CMAKE_CURRENT_SOURCE_DIR}/cmake/share")
list( INSERT CMAKE_MODULE_PATH 0 "${CMAKE_CURRENT_SOURCE_DIR}/cmake/${MULLE_SDE_REFLECT_DIR}")
list( INSERT CMAKE_MODULE_PATH 0 "${CMAKE_CURRENT_SOURCE_DIR}/cmake")

include( Environment)

include( Files)

#
# IDE support only makes sense in a mulle-sde build, and USE_DEPENDENCY_DIR
# is currently the best indicator we have for that
#
if( USE_DEPENDENCY_DIR)
   include( IDESupport OPTIONAL)
endif()


if( "${MULLE_PROJECT_TYPE}" STREQUAL "Executable")

   ### Executable

   include( Dependencies)
   include( Executable)

   # use EXECUTABLE_COMPILE_TARGET for compiler options
   target_compile_definitions( "${EXECUTABLE_COMPILE_TARGET}" PUBLIC)
   target_compile_options( "${EXECUTABLE_COMPILE_TARGET}" PUBLIC)
   # use EXECUTABLE_LINK_TARGET for linker options
   if( LINK_PHASE)
      target_link_options( "${EXECUTABLE_LINK_TARGET}" PUBLIC)
   endif()

   include( InstallExecutable)

   # only for Executable
   include( Motd OPTIONAL)


elseif( "${MULLE_PROJECT_TYPE}" STREQUAL "Framework")

   ### Framework

   include( Dependencies)
   include( Framework)
   include( InstallFramework)

elseif( "${MULLE_PROJECT_TYPE}" STREQUAL "Library")

   ### Library

   if( HEADER_PHASE)
      install( FILES ${INSTALL_PUBLIC_HEADERS}  DESTINATION "include/${PROJECT_NAME}")
      install( FILES ${INSTALL_PRIVATE_HEADERS} DESTINATION "include/${PROJECT_NAME}")
      install( FILES ${INSTALL_CMAKE_INCLUDES}  DESTINATION "include/${PROJECT_NAME}/cmake")

      # short cut out
      if( NOT COMPILE_PHASE AND NOT LINK_PHASE)
         return()
      endif()
   endif()

   if( LINK_PHASE)
      include( Dependencies OPTIONAL)
   endif()

   include( Library)

   #
   # A library without sources (a header-only library, or one whose sources a
   # platform gate cleared) becomes an INTERFACE library in Library.cmake. It
   # has no compile or link target, so every target_*() below would abort the
   # configure with `target "" is not built by this project`.
   #
   if( LIBRARY_COMPILE_TARGET)
      # use LIBRARY_COMPILE_TARGET for compiler options
      target_compile_definitions( "${LIBRARY_COMPILE_TARGET}" PUBLIC)
      target_compile_options( "${LIBRARY_COMPILE_TARGET}" PUBLIC)
      # use LIBRARY_LINK_TARGET for linker options
      if( LINK_PHASE)
         target_link_options( "${LIBRARY_LINK_TARGET}" PUBLIC)
      endif()
   endif()

   include( InstallLibrary)

   #
   # FindPackageSupport and AllLoadSupport work on the properties and the
   # archive of a real target (PUBLIC include dirs, WHOLE_ARCHIVE linking),
   # which an INTERFACE library can not carry, so skip them for one.
   #
   if( LINK_PHASE AND LIBRARY_COMPILE_TARGET)
      #
      # In a mulle-sde build the headers are installed into the SDK, so this
      # path is only for plain cmake consumers
      #
      if( NOT USE_DEPENDENCY_DIR)
         include( AddSubdirectorySupport)
      endif()
      include( FindPackageSupport)
   endif()

else()

   message( ERROR "Unknown project type \"${MULLE_PROJECT_TYPE}\"")

endif()

include( FinalOutput OPTIONAL)
