package com.example.data.local

import android.content.Context
import androidx.room.Dao
import androidx.room.Database
import androidx.room.Entity
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.PrimaryKey
import androidx.room.Query
import androidx.room.Room
import androidx.room.RoomDatabase
import kotlinx.coroutines.flow.Flow

@Entity(tableName = "outbox_mutations")
data class OutboxMutationEntity(
    @PrimaryKey val mutationId: String,
    val type: String,
    val endpoint: String,
    val method: String,
    val payloadJson: String,
    val summary: String,
    val createdAt: Long = System.currentTimeMillis(),
    val retryCount: Int = 0,
    val lastError: String? = null
)

@Dao
interface OutboxDao {
    @Query("SELECT * FROM outbox_mutations ORDER BY createdAt ASC")
    fun observeAll(): Flow<List<OutboxMutationEntity>>

    @Query("SELECT COUNT(*) FROM outbox_mutations")
    fun observeCount(): Flow<Int>

    @Query("SELECT * FROM outbox_mutations ORDER BY createdAt ASC LIMIT :limit")
    suspend fun getPendingBatch(limit: Int = 50): List<OutboxMutationEntity>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun enqueue(mutation: OutboxMutationEntity)

    @Query("DELETE FROM outbox_mutations WHERE mutationId IN (:ids)")
    suspend fun deleteByIds(ids: List<String>)

    @Query("UPDATE outbox_mutations SET retryCount = retryCount + 1, lastError = :error WHERE mutationId = :id")
    suspend fun recordFailure(id: String, error: String)

    @Query("DELETE FROM outbox_mutations")
    suspend fun clearAll()
}

@Database(
    entities = [OutboxMutationEntity::class],
    version = 1,
    exportSchema = false
)
abstract class OrbitusDatabase : RoomDatabase() {
    abstract fun outboxDao(): OutboxDao

    companion object {
        @Volatile
        private var INSTANCE: OrbitusDatabase? = null

        fun getInstance(context: Context): OrbitusDatabase {
            return INSTANCE ?: synchronized(this) {
                INSTANCE ?: Room.databaseBuilder(
                    context.applicationContext,
                    OrbitusDatabase::class.java,
                    "orbitus_mobile_outbox.db"
                ).fallbackToDestructiveMigration(dropAllTables = true)
                    .build()
                    .also { INSTANCE = it }
            }
        }
    }
}
