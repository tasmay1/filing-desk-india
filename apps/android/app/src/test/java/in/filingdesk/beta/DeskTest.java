package in.filingdesk.beta;

import static org.junit.Assert.*;

import java.io.IOException;
import java.math.BigDecimal;
import org.json.*;
import org.junit.Test;

public final class DeskTest {
  @Test
  public void timestamps() {
    assertEquals("13 Dec 2026 · 09:47 IST", Desk.date("2026-12-13T04:17:46.752449+00:00"));
    assertEquals(Desk.instant("2026-12-13"), Desk.instant("2026-12-12T18:30:00Z"));
    assertEquals(-1, Desk.instant("2026-02-30"));
    assertEquals(-1, Desk.instant("2026-12-13T04:17:46Zoops"));
  }

  @Test
  public void decimalMath() {
    assertEquals("₹12,34,567.89", Desk.rupees(new BigDecimal("1234567.89")));
    assertNull(Desk.number("1E12"));
    assertNull(Desk.number("-1"));
    assertEquals("", Desk.minimum(new JSONObject()));
  }

  @Test
  public void links() {
    assertTrue(Desk.safeHttps(Desk.SITE));
    for (String s :
        new String[] {
          "https://example.org@evil.example",
          "intent:",
          "file:///",
          "http://example.org",
          "https://safe.example\\@evil.example"
        }) assertFalse(Desk.safeHttps(s));
  }

  @Test
  public void rejectErrors() {
    for (String s :
        new String[] {"broken", "{}", "{\"state\":\"available\"}", "{\"state\":\"unavailable\"}"})
      assertThrows(IOException.class, () -> Desk.parse(s));
  }

  @Test
  public void missingEvidence() throws Exception {
    Desk d =
        Desk.parse(
            "{\"state\":\"available\",\"news\":[{\"status\":\"draft\"}],\"ipos\":[{}],\"filings\":[],\"events\":[]}");
    assertTrue(d.list(Desk.NEWS).isEmpty());
    assertTrue(d.list(Desk.IPO).isEmpty());
  }
}
