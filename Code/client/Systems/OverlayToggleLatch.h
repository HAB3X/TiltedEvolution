#pragma once

#include <atomic>

// Decides when the overlay's toggle key (F2, right Ctrl) opens or closes the overlay: on a release that follows a press,
// so a release some input stacks report twice toggles only once.
//
// The press can come from either input path. Skyrim registers its keyboard for raw input without window messages, so
// the press that opens the overlay is seen only by the DirectInput hook (which turns legacy messages back on as it
// enables itself); the window gets just the release. Both paths report presses here, and the release toggles.
// Atomic: DirectInput is read on the game's thread, window messages arrive on the window's.
class OverlayToggleLatch
{
public:
    void Press() noexcept { m_pressed.store(true, std::memory_order_relaxed); }

    // True when this release should toggle the overlay
    [[nodiscard]] bool Release() noexcept { return m_pressed.exchange(false, std::memory_order_relaxed); }

private:
    std::atomic<bool> m_pressed{false};
};
