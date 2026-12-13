package in.filingdesk.beta;

/** Default and release builds have no ad SDK, manifest entries, or network calls. */
final class AdSlots {
  static void place(ReaderUI reader, boolean banner) {}
}
