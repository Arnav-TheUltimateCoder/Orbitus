package com.example.data.network

import org.json.JSONArray
import org.json.JSONObject

object JsonParsingUtils {

    fun parseObjectOrNull(body: String): JSONObject? {
        val trimmed = body.trim()
        if (trimmed.isEmpty()) return null
        return try {
            if (trimmed.startsWith("{")) JSONObject(trimmed) else null
        } catch (_: Exception) {
            null
        }
    }

    fun parseArrayOrExtract(body: String, vararg keys: String): JSONArray {
        val trimmed = body.trim()
        if (trimmed.isEmpty()) return JSONArray()
        return try {
            when {
                trimmed.startsWith("[") -> JSONArray(trimmed)
                trimmed.startsWith("{") -> {
                    val root = JSONObject(trimmed)
                    for (key in keys) {
                        val direct = root.optJSONArray(key)
                        if (direct != null) return direct
                    }
                    val dataObj = root.optJSONObject("data")
                    if (dataObj != null) {
                        for (key in keys) {
                            val nested = dataObj.optJSONArray(key)
                            if (nested != null) return nested
                        }
                    }
                    root.optJSONArray("data") ?: JSONArray()
                }
                else -> JSONArray()
            }
        } catch (_: Exception) {
            JSONArray()
        }
    }

    fun JSONObject.str(vararg keys: String, default: String = ""): String {
        for (key in keys) {
            if (has(key) && !isNull(key)) {
                val value = optString(key, "").trim()
                if (value.isNotEmpty() && value != "null") return value
            }
        }
        return default
    }

    fun JSONObject.dbl(vararg keys: String, default: Double = 0.0): Double {
        for (key in keys) {
            if (has(key) && !isNull(key)) {
                val raw = opt(key)
                when (raw) {
                    is Number -> return raw.toDouble()
                    is String -> raw.replace(",", "").toDoubleOrNull()?.let { return it }
                }
            }
        }
        return default
    }

    fun JSONObject.intVal(vararg keys: String, default: Int = 0): Int {
        for (key in keys) {
            if (has(key) && !isNull(key)) {
                val raw = opt(key)
                when (raw) {
                    is Number -> return raw.toInt()
                    is String -> raw.toIntOrNull()?.let { return it }
                }
            }
        }
        return default
    }

    fun JSONObject.boolVal(vararg keys: String, default: Boolean = false): Boolean {
        for (key in keys) {
            if (has(key) && !isNull(key)) {
                val raw = opt(key)
                when (raw) {
                    is Boolean -> return raw
                    is String -> if (raw.equals("true", true)) return true else if (raw.equals("false", true)) return false
                }
            }
        }
        return default
    }

    fun JSONObject.stringList(vararg keys: String): List<String> {
        for (key in keys) {
            val arr = optJSONArray(key)
            if (arr != null) {
                val list = mutableListOf<String>()
                for (i in 0 until arr.length()) {
                    val v = arr.optString(i).trim()
                    if (v.isNotEmpty()) list.add(v)
                }
                return list
            }
        }
        return emptyList()
    }

    fun extractErrorMessage(body: String, fallback: String): String {
        val obj = parseObjectOrNull(body) ?: return fallback
        return obj.str("error_description", "message", "error", "msg", "detail", default = fallback)
    }
}
