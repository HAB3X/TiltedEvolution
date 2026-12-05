#pragma once

#include <string>

namespace stubs
{
// Returns true if the module name is found in the hard block list.
bool IsDllBlocked(std::wstring_view dllName);

// Returns true if the module is a Skyrim Souls RE related DLL.
bool IsSoulsRE(std::wstring_view dllName);

// Global flag indicating whether Skyrim Souls RE is active.
inline bool g_IsSoulsREActive{}; // inline: one flag for every file that includes this (FileMapping sets it, UI reads it)
} // namespace stubs
