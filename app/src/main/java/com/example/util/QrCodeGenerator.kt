package com.example.util

/**
 * Lightweight ISO/IEC 18004 QR Code matrix generator (Byte mode, Error Correction Level L,
 * Versions 1..6 supporting up to 134 UTF-8 bytes — ample for UPI payment URIs).
 */
object QrCodeGenerator {

    private data class VersionSpec(
        val version: Int,
        val size: Int,
        val dataCodewords: Int,
        val ecCodewords: Int,
        val alignmentCenters: IntArray
    )

    private val specs = listOf(
        VersionSpec(1, 21, 19, 7, intArrayOf()),
        VersionSpec(2, 25, 34, 10, intArrayOf(6, 18)),
        VersionSpec(3, 29, 55, 15, intArrayOf(6, 22)),
        VersionSpec(4, 33, 80, 20, intArrayOf(6, 26)),
        VersionSpec(5, 37, 108, 26, intArrayOf(6, 30)),
        VersionSpec(6, 41, 136, 36, intArrayOf(6, 34))
    )

    fun encode(text: String): Array<BooleanArray> {
        val rawBytes = text.toByteArray(Charsets.UTF_8)
        val spec = specs.firstOrNull { rawBytes.size + 3 <= it.dataCodewords } ?: specs.last()
        val payload = if (rawBytes.size + 3 > spec.dataCodewords) {
            rawBytes.copyOf(spec.dataCodewords - 3)
        } else {
            rawBytes
        }

        val bits = ArrayList<Int>(spec.dataCodewords * 8)
        appendBits(bits, 0b0100, 4) // Byte mode
        appendBits(bits, payload.size, 8)
        for (b in payload) {
            appendBits(bits, b.toInt() and 0xFF, 8)
        }
        val totalDataBits = spec.dataCodewords * 8
        val terminator = minOf(4, totalDataBits - bits.size)
        appendBits(bits, 0, terminator)
        while (bits.size % 8 != 0) bits.add(0)

        var padToggle = true
        while (bits.size < totalDataBits) {
            appendBits(bits, if (padToggle) 0xEC else 0x11, 8)
            padToggle = !padToggle
        }

        val dataBytes = IntArray(spec.dataCodewords) { i ->
            var v = 0
            for (b in 0 until 8) {
                v = (v shl 1) or bits[i * 8 + b]
            }
            v
        }

        val ecBytes = computeReedSolomon(dataBytes, spec.ecCodewords)
        val allCodewords = dataBytes + ecBytes

        val size = spec.size
        val modules = Array(size) { BooleanArray(size) }
        val isFunction = Array(size) { BooleanArray(size) }

        placeFinderPattern(modules, isFunction, 0, 0)
        placeFinderPattern(modules, isFunction, size - 7, 0)
        placeFinderPattern(modules, isFunction, 0, size - 7)

        for (i in 8 until size - 8) {
            setFunc(modules, isFunction, i, 6, i % 2 == 0)
            setFunc(modules, isFunction, 6, i, i % 2 == 0)
        }

        if (spec.alignmentCenters.isNotEmpty()) {
            for (cy in spec.alignmentCenters) {
                for (cx in spec.alignmentCenters) {
                    if ((cx == 6 && cy == 6) || (cx == 6 && cy == size - 7) || (cx == size - 7 && cy == 6)) continue
                    placeAlignmentPattern(modules, isFunction, cx, cy)
                }
            }
        }

        // Dark module & reserve format info areas
        setFunc(modules, isFunction, 8, size - 8, true)
        reserveFormatBits(isFunction, size)

        // Place data bits (mask pattern 0: (r + c) % 2 == 0)
        var bitIdx = 0
        val totalBits = allCodewords.size * 8
        var right = size - 1
        var upward = true
        while (right >= 1) {
            if (right == 6) right--
            for (step in 0 until size) {
                val r = if (upward) size - 1 - step else step
                for (colOffset in 0..1) {
                    val c = right - colOffset
                    if (!isFunction[r][c]) {
                        val bit = if (bitIdx < totalBits) {
                            ((allCodewords[bitIdx ushr 3] ushr (7 - (bitIdx and 7))) and 1) == 1
                        } else {
                            false
                        }
                        bitIdx++
                        val masked = if ((r + c) % 2 == 0) !bit else bit
                        modules[r][c] = masked
                    }
                }
            }
            upward = !upward
            right -= 2
        }

        // Format bits for EC Level L (01) and Mask 0 (000) -> 0x77C4 (111011111000100)
        val formatBits = 0b111011111000100
        writeFormatBits(modules, size, formatBits)

        return modules
    }

    private fun appendBits(list: MutableList<Int>, value: Int, count: Int) {
        for (i in count - 1 downTo 0) {
            list.add((value ushr i) and 1)
        }
    }

    private fun setFunc(
        modules: Array<BooleanArray>,
        isFunction: Array<BooleanArray>,
        x: Int,
        y: Int,
        dark: Boolean
    ) {
        if (y in modules.indices && x in modules.indices) {
            modules[y][x] = dark
            isFunction[y][x] = true
        }
    }

    private fun placeFinderPattern(
        modules: Array<BooleanArray>,
        isFunction: Array<BooleanArray>,
        left: Int,
        top: Int
    ) {
        for (dy in -1..7) {
            for (dx in -1..7) {
                val x = left + dx
                val y = top + dy
                if (x !in modules.indices || y !in modules.indices) continue
                val dark = dx in 0..6 && dy in 0..6 && (
                    dx == 0 || dx == 6 || dy == 0 || dy == 6 || (dx in 2..4 && dy in 2..4)
                    )
                setFunc(modules, isFunction, x, y, dark)
            }
        }
    }

    private fun placeAlignmentPattern(
        modules: Array<BooleanArray>,
        isFunction: Array<BooleanArray>,
        cx: Int,
        cy: Int
    ) {
        for (dy in -2..2) {
            for (dx in -2..2) {
                val dist = maxOf(kotlin.math.abs(dx), kotlin.math.abs(dy))
                setFunc(modules, isFunction, cx + dx, cy + dy, dist != 1)
            }
        }
    }

    private fun reserveFormatBits(isFunction: Array<BooleanArray>, size: Int) {
        for (i in 0..8) {
            isFunction[8][i] = true
            isFunction[i][8] = true
        }
        for (i in 0..7) {
            isFunction[8][size - 1 - i] = true
            isFunction[size - 1 - i][8] = true
        }
    }

    private fun writeFormatBits(modules: Array<BooleanArray>, size: Int, formatBits: Int) {
        for (i in 0..5) modules[8][i] = ((formatBits ushr (14 - i)) and 1) == 1
        modules[8][7] = ((formatBits ushr 8) and 1) == 1
        modules[8][8] = ((formatBits ushr 7) and 1) == 1
        modules[7][8] = ((formatBits ushr 6) and 1) == 1
        for (i in 9..14) modules[14 - i][8] = ((formatBits ushr (14 - i)) and 1) == 1

        for (i in 0..7) modules[size - 1 - i][8] = ((formatBits ushr (14 - i)) and 1) == 1
        for (i in 8..14) modules[8][size - 15 + i] = ((formatBits ushr (14 - i)) and 1) == 1
    }

    private fun computeReedSolomon(data: IntArray, ecCount: Int): IntArray {
        val gen = rsGenerator(ecCount)
        val rem = IntArray(ecCount)
        for (b in data) {
            val factor = b xor rem[0]
            System.arraycopy(rem, 1, rem, 0, ecCount - 1)
            rem[ecCount - 1] = 0
            for (i in 0 until ecCount) {
                rem[i] = rem[i] xor gfMul(gen[i], factor)
            }
        }
        return rem
    }

    private fun rsGenerator(degree: Int): IntArray {
        var result = IntArray(degree)
        result[degree - 1] = 1
        var root = 1
        for (i in 0 until degree) {
            val next = IntArray(degree)
            for (j in 0 until degree) {
                next[j] = gfMul(result[j], root)
                if (j + 1 < degree) {
                    next[j] = next[j] xor result[j + 1]
                }
            }
            result = next
            root = gfMul(root, 0x02)
        }
        return result
    }

    private fun gfMul(a: Int, b: Int): Int {
        var x = a
        var y = b
        var res = 0
        repeat(8) {
            if ((y and 1) != 0) res = res xor x
            val hi = x and 0x80
            x = (x shl 1) and 0xFF
            if (hi != 0) x = x xor 0x1D
            y = y ushr 1
        }
        return res
    }
}
