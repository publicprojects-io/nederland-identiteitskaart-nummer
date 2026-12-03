# An alternative to the Makefile:
#   cmake -S . -B build/cmake && cmake --build build/cmake && ctest --test-dir build/cmake
cmake_minimum_required(VERSION 3.16)
project(nederland_identiteitskaart_nummer LANGUAGES C)

set(CMAKE_C_STANDARD 11)
set(CMAKE_C_STANDARD_REQUIRED ON)
set(CMAKE_C_EXTENSIONS OFF)

add_library(nederland_identiteitskaart_nummer STATIC src/nederland_identiteitskaart_nummer.c)
target_include_directories(nederland_identiteitskaart_nummer PUBLIC ${CMAKE_CURRENT_SOURCE_DIR}/include)
if(NOT MSVC)
  target_compile_options(nederland_identiteitskaart_nummer PRIVATE -Wall -Wextra -Wpedantic -Werror -Wconversion -Wsign-conversion)
endif()

include(CTest)
if(BUILD_TESTING)
  add_executable(test_nederland_identiteitskaart_nummer tests/test_nederland_identiteitskaart_nummer.c)
  target_link_libraries(test_nederland_identiteitskaart_nummer PRIVATE nederland_identiteitskaart_nummer)
  if(NOT MSVC)
    target_compile_options(test_nederland_identiteitskaart_nummer PRIVATE -Wall -Wextra -Wpedantic -Werror -Wconversion -Wsign-conversion)
  endif()
  add_test(NAME test_nederland_identiteitskaart_nummer COMMAND test_nederland_identiteitskaart_nummer)
endif()
