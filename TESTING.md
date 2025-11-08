# End-to-End Testing Guide

## 🧪 Complete Feature Testing Checklist

### Prerequisites
1. ✅ Extension is built: `npm run build`
2. ✅ Extension is loaded in Chrome/Edge (`chrome://extensions/`)
3. ✅ Developer mode is enabled
4. ✅ Gmail is open in a browser tab

---

## Test 1: Extension Installation & Basic Setup

### Steps:
1. Go to `chrome://extensions/`
2. Verify "Unsubscribe Killer" appears in the list
3. Check that the extension icon is visible in the toolbar
4. Verify extension status is "Enabled"

### Expected Result:
- ✅ Extension loads without errors
- ✅ Icon appears in browser toolbar
- ✅ No console errors in extension background page

### How to Check:
- Open DevTools → Extensions → Background page → Console
- Should see no errors

---

## Test 2: Inbox Email Detection (NEW FEATURE)

### Steps:
1. Open Gmail inbox
2. Wait 2-3 seconds for the extension to scan
3. Look for unsubscribe badges/buttons on email list items

### Expected Result:
- ✅ Emails with unsubscribe links show a badge/button
- ✅ Badge appears next to sender name or in email preview
- ✅ Clicking badge shows quick unsubscribe option

### How to Verify:
- Check inbox list for visual indicators
- Hover over emails to see unsubscribe options
- Console should show detection logs (optional)

---

## Test 3: Floating Panel (Email View)

### Steps:
1. Click on any marketing/newsletter email to open it
2. Wait 1-2 seconds

### Expected Result:
- ✅ Beautiful floating panel appears in top-right corner
- ✅ Panel shows sender name and email
- ✅ "Unsubscribe in one tap" button is visible
- ✅ "Autoblock future emails" checkbox is visible
- ✅ Panel has smooth slide-in animation

### How to Verify:
- Panel should be visible and styled
- All buttons are clickable
- Panel closes when clicking × or outside

---

## Test 4: Unsubscribe Functionality

### Steps:
1. Open an email with unsubscribe link
2. Click "🚫 Unsubscribe in one tap" button
3. Check browser console for any errors

### Expected Result:
- ✅ Panel closes after clicking unsubscribe
- ✅ Toast notification appears (if implemented)
- ✅ Email is removed from senders list
- ✅ Analytics counter increases

### How to Verify:
- Open extension popup → Check senders list
- Check analytics numbers
- Verify email is no longer in list

---

## Test 5: Auto-Block Feature

### Steps:
1. Open an email
2. Check "🛡️ Autoblock future emails" checkbox
3. Close the panel
4. Check if future emails from same sender are auto-archived

### Expected Result:
- ✅ Checkbox can be toggled
- ✅ Rule is saved
- ✅ Future emails from sender are auto-archived
- ✅ Sender appears in blocked list

### How to Verify:
- Open extension popup → Check blocked count
- Send test email from same sender (if possible)
- Verify it gets auto-archived

---

## Test 6: Popup Dashboard - Basic View

### Steps:
1. Click extension icon in toolbar
2. Wait for popup to load

### Expected Result:
- ✅ Popup opens without errors
- ✅ Shows analytics cards (Unsubscribed, Blocked, Auto-blocked)
- ✅ Shows list of detected senders (if any)
- ✅ Beautiful gradient header is visible
- ✅ No loading errors

### How to Verify:
- Check browser console (F12) for errors
- Verify UI elements are visible
- Check that styling is applied correctly

---

## Test 7: Popup Dashboard - Search Feature

### Steps:
1. Open popup dashboard
2. Type in search box (if senders exist)
3. Try different search terms

### Expected Result:
- ✅ Search box is visible and functional
- ✅ Results filter as you type
- ✅ Search works for sender name and email
- ✅ Empty state shows when no results

### How to Verify:
- Type sender name → Should filter
- Type email address → Should filter
- Clear search → All senders reappear

---

## Test 8: Popup Dashboard - Sort Feature

### Steps:
1. Open popup dashboard
2. Click sort dropdown
3. Try different sort options:
   - Most Recent
   - Name
   - Frequency
   - Email Count

### Expected Result:
- ✅ Sort dropdown is visible
- ✅ All sort options are available
- ✅ List reorders based on selection
- ✅ Sort persists during session

### How to Verify:
- Select "Name" → List sorted alphabetically
- Select "Frequency" → List sorted by frequency
- Verify sorting works correctly

---

## Test 9: Popup Dashboard - Multi-Select

### Steps:
1. Open popup dashboard
2. Check individual sender checkboxes
3. Check "Select all" checkbox
4. Uncheck some items

### Expected Result:
- ✅ Individual checkboxes work
- ✅ "Select all" selects/deselects all
- ✅ Selection count updates
- ✅ "Unsubscribe All" button appears when items selected

### How to Verify:
- Check 2-3 senders → Count shows "X selected"
- Check "Select all" → All checked
- Uncheck one → Count decreases

---

## Test 10: Batch Unsubscribe

### Steps:
1. Select multiple senders (2-3)
2. Click "Unsubscribe All" button
3. Confirm in dialog

### Expected Result:
- ✅ Confirmation dialog appears
- ✅ Dialog shows correct count
- ✅ After confirmation, all selected senders are unsubscribed
- ✅ Toast notifications appear
- ✅ Senders removed from list
- ✅ Analytics updated

### How to Verify:
- Dialog shows "Unsubscribe from X senders?"
- After confirm, senders disappear from list
- Analytics numbers increase
- Success toast appears

---

## Test 11: Individual Actions in Dashboard

### Steps:
1. Open popup dashboard
2. Click "Unsubscribe" button on a single sender
3. Toggle "Block" checkbox on a sender

### Expected Result:
- ✅ Individual unsubscribe works
- ✅ Block toggle works
- ✅ Toast notifications appear
- ✅ UI updates immediately
- ✅ Processing state shows during action

### How to Verify:
- Click unsubscribe → Sender removed
- Toggle block → Checkbox state changes
- Toast shows success message

---

## Test 12: Analytics Tracking

### Steps:
1. Perform several unsubscribe actions
2. Block a few senders
3. Check analytics numbers

### Expected Result:
- ✅ Unsubscribed count increases
- ✅ Blocked count increases
- ✅ Auto-blocked count tracks correctly
- ✅ Numbers persist after reload

### How to Verify:
- Unsubscribe 2 emails → Count = 2
- Block 1 sender → Blocked = 1
- Reload extension → Numbers persist

---

## Test 13: Email Detection Accuracy

### Steps:
1. Open various types of emails:
   - Marketing email with unsubscribe link
   - Newsletter with unsubscribe
   - Personal email (should not trigger)
   - Email without unsubscribe link

### Expected Result:
- ✅ Marketing emails detected correctly
- ✅ Unsubscribe links found
- ✅ Personal emails ignored
- ✅ Panel only shows for subscription emails

### How to Verify:
- Marketing email → Panel appears
- Personal email → No panel
- Email without link → Panel shows but no unsubscribe button

---

## Test 14: Error Handling

### Steps:
1. Try to unsubscribe from email with invalid link
2. Check console for errors
3. Verify extension doesn't crash

### Expected Result:
- ✅ Errors are caught gracefully
- ✅ User sees error toast
- ✅ Extension continues working
- ✅ No crashes or freezes

### How to Verify:
- Invalid unsubscribe → Error toast appears
- Extension still functional
- No console errors break functionality

---

## Test 15: Data Persistence

### Steps:
1. Unsubscribe from some emails
2. Block some senders
3. Close browser
4. Reopen browser and extension

### Expected Result:
- ✅ All data persists
- ✅ Senders list maintained
- ✅ Analytics numbers preserved
- ✅ Block rules still active

### How to Verify:
- Close browser completely
- Reopen → Check popup
- All data should be there

---

## Test 16: Performance

### Steps:
1. Open Gmail with many emails
2. Let extension scan inbox
3. Check for lag or slowdown

### Expected Result:
- ✅ No noticeable lag
- ✅ Scanning happens in background
- ✅ UI remains responsive
- ✅ Memory usage reasonable

### How to Verify:
- Open Gmail with 50+ emails
- Check browser performance
- No freezing or lag

---

## 🐛 Common Issues & Solutions

### Issue: Popup doesn't open
**Solution:** Check console for errors, verify popup.html exists in dist/

### Issue: Panel doesn't appear
**Solution:** Make sure you're viewing an email (not just inbox), wait 1-2 seconds

### Issue: Unsubscribe doesn't work
**Solution:** Check if unsubscribe link is valid, some require additional steps

### Issue: Icons missing
**Solution:** Run `npm run icons` to regenerate icons

### Issue: Extension not detecting emails
**Solution:** Reload extension, check console for errors, verify Gmail is fully loaded

---

## 📊 Test Results Template

```
Date: __________
Tester: __________
Browser: Chrome/Edge v__________

Test 1: Installation          [ ] Pass [ ] Fail
Test 2: Inbox Detection        [ ] Pass [ ] Fail
Test 3: Floating Panel        [ ] Pass [ ] Fail
Test 4: Unsubscribe           [ ] Pass [ ] Fail
Test 5: Auto-Block            [ ] Pass [ ] Fail
Test 6: Popup Dashboard       [ ] Pass [ ] Fail
Test 7: Search                [ ] Pass [ ] Fail
Test 8: Sort                  [ ] Pass [ ] Fail
Test 9: Multi-Select          [ ] Pass [ ] Fail
Test 10: Batch Unsubscribe    [ ] Pass [ ] Fail
Test 11: Individual Actions  [ ] Pass [ ] Fail
Test 12: Analytics           [ ] Pass [ ] Fail
Test 13: Detection Accuracy  [ ] Pass [ ] Fail
Test 14: Error Handling      [ ] Pass [ ] Fail
Test 15: Data Persistence    [ ] Pass [ ] Fail
Test 16: Performance         [ ] Pass [ ] Fail

Notes:
_________________________________
_________________________________
```

---

## 🎯 Quick Smoke Test (5 minutes)

If you're short on time, test these critical features:

1. ✅ Extension loads without errors
2. ✅ Inbox shows unsubscribe badges
3. ✅ Floating panel appears when opening email
4. ✅ Unsubscribe button works
5. ✅ Popup dashboard opens and shows senders
6. ✅ Search and sort work
7. ✅ Batch unsubscribe works

If all these pass, the extension is working! 🎉

