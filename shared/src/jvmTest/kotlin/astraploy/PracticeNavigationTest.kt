package astraploy

import java.io.File
import kotlin.test.*
import kotlinx.serialization.json.*

class PracticeNavigationTest {
    @Test fun allArchivedPagesHaveNativeDestinations() {
        val manifest = listOf("../miniProgram/app.json","miniProgram/app.json").map(::File).first { it.isFile }
        val config = Json.parseToJsonElement(manifest.readText()).jsonObject
        val routes = config.getValue("pages").jsonArray.map { it.jsonPrimitive.content } +
            config.getValue("subPackages").jsonArray.flatMap { pkg ->
                val root = pkg.jsonObject.getValue("root").jsonPrimitive.content
                pkg.jsonObject.getValue("pages").jsonArray.map { root + it.jsonPrimitive.content }
            }
        assertEquals(63,routes.distinct().size)
        // Old links to the retired promotions page land on the practice home.
        assertEquals(setOf("pages/home/home", "pages/usercenter/usercenter"),
            routes.filter { practiceDestination("/" + it) == "home" }.toSet())
        assertEquals(8,shareEntries.size)
        assertTrue(shareEntries.all { it.removePrefix("/") in routes })
        assertEquals("4级+1",routeOptions("/pages/demo?name=4%E7%BA%A7%2B1")["name"])
    }
}
