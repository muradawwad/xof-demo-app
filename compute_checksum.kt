#!/usr/bin/env kotlin

import java.security.MessageDigest
import kotlinx.serialization.json.*
import java.io.File

fun sha256Hex(bytes: ByteArray): String {
    val digest = MessageDigest.getInstance("SHA-256")
    val hash = digest.digest(bytes)
    return hash.joinToString("") { "%02x".format(it) }
}

fun main(args: Array<String>) {
    if (args.isEmpty()) {
        println("Usage: kotlin compute_checksum.kt <envelope.json>")
        return
    }
    
    val file = File(args[0])
    if (!file.exists()) {
        println("File not found: ${file.absolutePath}")
        return
    }
    
    val json = Json {
        ignoreUnknownKeys = false
        isLenient = true
        explicitNulls = false
        encodeDefaults = true
    }
    
    val envelope = json.decodeFromString<Map<String, JsonElement>>(file.readText())
    val payload = envelope["payload"] as? JsonObject ?: run {
        println("No payload found in envelope")
        return
    }
    
    // Encode payload to canonical JSON (compact, no whitespace)
    val canonical = json.encodeToString(JsonObject.serializer(), payload)
    val checksum = sha256Hex(canonical.toByteArray())
    
    println("Computed checksum: $checksum")
    println("\nCanonical payload JSON:")
    println(canonical)
}


