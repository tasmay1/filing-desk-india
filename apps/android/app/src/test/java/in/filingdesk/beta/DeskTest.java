package in.filingdesk.beta;

import static org.junit.Assert.*;

import java.io.IOException;
import java.math.BigDecimal;
import org.json.*;
import org.junit.Test;

public final class DeskTest {
  @Test
  public void agentPublishedArticlesAreLabelled() throws Exception {
    assertTrue(Desk.aiDrafted(new JSONObject().put("published_by_agent", true)));
    assertFalse(Desk.aiDrafted(new JSONObject().put("published_by_agent", false)));
    assertFalse(Desk.aiDrafted(new JSONObject()));
    assertFalse(Desk.aiDrafted(null));
    assertTrue(Desk.AI_NOTE.contains("without editor review"));
  }

  @Test
  public void appUsesThePublicDomain() {
    assertEquals("https://filingdeskindia.net", Desk.SITE);
  }

  @Test
  public void subscriptionUsesExplicitBasisAndPreservesZero() throws Exception {
    JSONObject row = new JSONObject()
        .put("subscription_basis", "lower_bound")
        .put("total_multiple", 5)
        .put("lower_bound_multiple", 2.5)
        .put("retail_multiple", 0);
    assertEquals("≥ 2.5×", Desk.subscriptionTotal(row));
    assertEquals("0×", Desk.subscriptionMultiple(row, "retail_multiple"));
    assertEquals("", Desk.subscriptionMultiple(row, "small_hni_multiple"));
    row.put("subscription_basis", "bids_only");
    assertEquals("", Desk.subscriptionTotal(row));
  }

  @Test
  public void issueConfirmationComesFromDesk() throws Exception {
    JSONObject o =
        new JSONObject()
            .put("status", "closed")
            .put("listing_date", "2020-01-01")
            .put("allotment_date", "2019-12-28");
    assertTrue(Desk.issueDate(o, "listing_date").contains("Unconfirmed"));
    o.put("status", "allotted");
    assertFalse(Desk.issueDate(o, "allotment_date").contains("Unconfirmed"));
    assertTrue(Desk.issueDate(o, "listing_date").contains("Unconfirmed"));
    o.put("status", "listed");
    assertFalse(Desk.issueDate(o, "listing_date").contains("Unconfirmed"));
    assertEquals("", Desk.issueDate(o, "open_date"));
  }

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
