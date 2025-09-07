// app/(tabs)/upload.tsx
import React, { useRef, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import * as Progress from "react-native-progress";
import Screen from "~/components/ui/Screen";
import { getPendingTests as getPendingTestsFromDB, getDatabase } from "~/db/queries";
import { checkConnectivity } from "~/utils/network";
import { syncPendingTests } from "~/services/sync";
import { Button } from "~/components/ui/button";
import AppText from "~/components/ui/AppText";
import { useTheme } from "~/theme/ThemeProvider";

export default function UploadScreen() {
  const theme = useTheme();
  const [syncing, setSyncing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const [totalTests, setTotalTests] = useState(0);
  const [syncedTests, setSyncedTests] = useState(0);
  const [failedTests, setFailedTests] = useState(0);
  const cancelRef = useRef(false);

  const startSync = async () => {
    const isConnected = await checkConnectivity();
    if (!isConnected) {
      setStatus("No internet connection");
      return;
    }

    try {
      setSyncing(true);
      setStatus("Preparing sync...");
      setProgress(0);
      setSyncedTests(0);
      setFailedTests(0);
      cancelRef.current = false;

      const pendingTests = await getPendingTestsFromDB();
      setTotalTests(pendingTests.length);

      if (pendingTests.length === 0) {
        setStatus("No pending tests to sync");
        setSyncing(false);
        return;
      }

      const result = await syncPendingTests({
        onStatus: (msg) => setStatus(msg),
        onProgress: ({ index, total }) => {
          setSyncedTests(index);
          setProgress(total > 0 ? index / total : 0);
        },
        shouldCancel: () => cancelRef.current,
      });

      setSyncedTests(result.synced);
      setFailedTests(result.failed);

      // After sync, delete all tests with syncStatus 'synced'
      const db = await getDatabase();
      await db.runAsync('DELETE FROM tests WHERE syncStatus = ?', ['synced']);

      setStatus(
        `Sync complete. ${result.synced} success${result.failed ? `, ${result.failed} failed` : ``}.`
      );
      setProgress(0);
      setTotalTests(0);
    } catch (error) {
      setStatus("Sync failed. Please try again.");
      console.error("Sync error:", error);
    } finally {
      setSyncing(false);
    }
  };

  const cancelSync = () => {
    cancelRef.current = true;
    setStatus("Cancelling...");
  };

  return (
    <Screen>
      <View style={styles.container}>
        <AppText style={styles.title}>Upload Tests</AppText>

        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.cardBorder }] }>
          {/* Status */}
          <View style={styles.rowBetween}>
            <AppText style={styles.statusText}>{status || "Idle"}</AppText>
            {syncing ? (
              <AppText color="muted" style={styles.countText}>
                {syncedTests} / {totalTests}
              </AppText>
            ) : (
              <AppText color="muted" style={styles.countText}>
                {syncedTests} synced{failedTests ? `, ${failedTests} failed` : ``}
              </AppText>
            )}
          </View>

          {/* Progress */}
          <View style={styles.progressContainer}>
            <Progress.Bar
              progress={progress}
              width={null}
              height={8}
              color={theme.primary}
              unfilledColor={theme.cardBorder}
              borderWidth={0}
              borderRadius={4}
              style={styles.progressBar}
            />
            <View style={styles.rowBetween}>
              <AppText color="muted" style={styles.caption}>Overall progress</AppText>
              <AppText color="muted" style={styles.caption}>{Math.round(progress * 100)}%</AppText>
            </View>
          </View>

          {/* Actions */}
          <View style={styles.actionsRow}>
            <Button onPress={startSync} disabled={syncing} style={{ flex: 1 }}>
              {syncing ? "Syncing..." : "Start Sync"}
            </Button>
            <View style={{ width: 12 }} />
            <Button
              variant="outline"
              onPress={cancelSync}
              disabled={!syncing}
              style={{ flex: 1 }}
            >
              Cancel
            </Button>
          </View>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
  },
  card: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    gap: 16,
  },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  statusText: {
    fontSize: 16,
  },
  countText: {
    fontSize: 14,
  },
  progressContainer: {
    gap: 8,
  },
  progressBar: {
    width: "100%",
  },
  caption: {
    fontSize: 12,
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
  },
});
