package com.underscore.orbitus.network

import okhttp3.Dns
import okhttp3.HttpUrl.Companion.toHttpUrl
import okhttp3.OkHttpClient
import okhttp3.dnsoverhttps.DnsOverHttps
import java.net.InetAddress
import java.net.UnknownHostException
import java.util.concurrent.TimeUnit

/**
 * Resilient OkHttp DNS resolver that tries Android's system DNS first and
 * automatically falls back to DNS-over-HTTPS (Cloudflare 1.1.1.1 -> Google 8.8.8.8)
 * when carrier/ISP resolvers block or fail to resolve domains such as *.supabase.co.
 */
class ResilientDns : Dns {

    private val bootstrapClient: OkHttpClient by lazy {
        OkHttpClient.Builder()
            .connectTimeout(8, TimeUnit.SECONDS)
            .readTimeout(8, TimeUnit.SECONDS)
            .writeTimeout(8, TimeUnit.SECONDS)
            .build()
    }

    private val cloudflareDns: DnsOverHttps by lazy {
        DnsOverHttps.Builder()
            .client(bootstrapClient)
            .url("https://1.1.1.1/dns-query".toHttpUrl())
            .bootstrapDnsHosts(
                InetAddress.getByName("1.1.1.1"),
                InetAddress.getByName("1.0.0.1")
            )
            .build()
    }

    private val googleDns: DnsOverHttps by lazy {
        DnsOverHttps.Builder()
            .client(bootstrapClient)
            .url("https://8.8.8.8/dns-query".toHttpUrl())
            .bootstrapDnsHosts(
                InetAddress.getByName("8.8.8.8"),
                InetAddress.getByName("8.8.4.4")
            )
            .build()
    }

    override fun lookup(hostname: String): List<InetAddress> {
        val isLocalhost = hostname.equals("localhost", ignoreCase = true) ||
            hostname == "127.0.0.1" ||
            hostname == "::1"

        var systemError: UnknownHostException? = null
        try {
            val systemAddresses = Dns.SYSTEM.lookup(hostname)
            val usable = if (isLocalhost) {
                systemAddresses
            } else {
                systemAddresses.filterNot { it.isAnyLocalAddress || it.isLoopbackAddress }
            }
            if (usable.isNotEmpty()) {
                return usable
            }
        } catch (e: UnknownHostException) {
            systemError = e
        }

        val dohFailures = mutableListOf<Throwable>()

        try {
            val cfAddresses = cloudflareDns.lookup(hostname)
            if (cfAddresses.isNotEmpty()) {
                return cfAddresses
            }
        } catch (e: Exception) {
            dohFailures.add(e)
        }

        try {
            val googleAddresses = googleDns.lookup(hostname)
            if (googleAddresses.isNotEmpty()) {
                return googleAddresses
            }
        } catch (e: Exception) {
            dohFailures.add(e)
        }

        throw UnknownHostException(
            "Unable to resolve host \"$hostname\" via System DNS or DoH (Cloudflare/Google)."
        ).apply {
            systemError?.let { initCause(it) }
            dohFailures.forEach { addSuppressed(it) }
        }
    }
}
