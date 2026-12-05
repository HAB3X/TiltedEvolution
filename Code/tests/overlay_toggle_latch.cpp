#include <catch2/catch.hpp>

#include "../client/Systems/OverlayToggleLatch.h"

TEST_CASE("The overlay toggles on a release that follows a press", "[client.input]")
{
    OverlayToggleLatch latch;

    SECTION("a press then a release toggles once, a repeated release doesn't toggle again")
    {
        latch.Press();
        REQUIRE(latch.Release());
        REQUIRE_FALSE(latch.Release());
    }

    SECTION("a release with no press before it doesn't toggle")
    {
        REQUIRE_FALSE(latch.Release());
    }

    SECTION("a press seen only by the DirectInput hook still lets the window's release toggle")
    {
        // Skyrim's raw-input keyboard sends no window message for the press that enables the hook
        latch.Press();      // DirectInput hook
        REQUIRE(latch.Release()); // window message
    }

    SECTION("the press reported by both paths still toggles once")
    {
        latch.Press(); // DirectInput hook
        latch.Press(); // window message
        REQUIRE(latch.Release());
        REQUIRE_FALSE(latch.Release());
    }
}
