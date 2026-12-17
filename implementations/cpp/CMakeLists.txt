cmake_minimum_required(VERSION 3.16)

project(nederland_identiteitskaart_nummer
  VERSION 0.1.0
  DESCRIPTION "Validate the National Identity Card Number of Netherlands"
  HOMEPAGE_URL "https://github.com/publicprojects-io/nederland-identiteitskaart-nummer/tree/main/implementations/cpp"
  LANGUAGES CXX)

include(GNUInstallDirs)

# The header-only library: link publicprojects::nederland_identiteitskaart_nummer to get the include path and C++17.
add_library(nederland_identiteitskaart_nummer INTERFACE)
add_library(publicprojects::nederland_identiteitskaart_nummer ALIAS nederland_identiteitskaart_nummer)
target_include_directories(nederland_identiteitskaart_nummer INTERFACE
  $<BUILD_INTERFACE:${CMAKE_CURRENT_SOURCE_DIR}/include>
  $<INSTALL_INTERFACE:${CMAKE_INSTALL_INCLUDEDIR}>)
target_compile_features(nederland_identiteitskaart_nummer INTERFACE cxx_std_17)

# cmake --install puts the header and a package configuration in place, so that
# find_package(nederland_identiteitskaart_nummer CONFIG REQUIRED) provides publicprojects::nederland_identiteitskaart_nummer.
install(TARGETS nederland_identiteitskaart_nummer EXPORT nederland_identiteitskaart_nummer-targets)
install(DIRECTORY include/ DESTINATION ${CMAKE_INSTALL_INCLUDEDIR})
install(EXPORT nederland_identiteitskaart_nummer-targets
  FILE nederland_identiteitskaart_nummerConfig.cmake
  NAMESPACE publicprojects::
  DESTINATION ${CMAKE_INSTALL_LIBDIR}/cmake/nederland_identiteitskaart_nummer)

# The tests build only when this is the top-level project, not when it is fetched by another.
if(CMAKE_SOURCE_DIR STREQUAL CMAKE_CURRENT_SOURCE_DIR)
  option(BUILD_TESTING "Build the tests" ON)
  if(BUILD_TESTING)
    enable_testing()
    add_executable(test_nederland_identiteitskaart_nummer tests/test_nederland_identiteitskaart_nummer.cpp tests/second_unit.cpp)
    target_link_libraries(test_nederland_identiteitskaart_nummer PRIVATE publicprojects::nederland_identiteitskaart_nummer)
    set_target_properties(test_nederland_identiteitskaart_nummer PROPERTIES CXX_EXTENSIONS OFF)
    if(MSVC)
      target_compile_options(test_nederland_identiteitskaart_nummer PRIVATE /W4 /WX /utf-8)
    else()
      target_compile_options(test_nederland_identiteitskaart_nummer PRIVATE -Wall -Wextra -Wpedantic -Werror -Wconversion -Wsign-conversion -Wshadow)
    endif()
    add_test(NAME test_nederland_identiteitskaart_nummer COMMAND test_nederland_identiteitskaart_nummer)
  endif()
endif()
