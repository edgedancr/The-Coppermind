---
type: notebook-note
---
# Phase 0 checklist: does Headless Sync work for the Coppermind mobile vault?

Everything here happens in a throwaway vault called **Coppermind-Spike**, in the folder
`C:\Users\<you>\Coppermind-Spike`. Your real Coppermind is never touched. Nothing here
uses your real notes.

Run every step like this, from PowerShell, in the folder where you saved the script
(no Windows settings need changing):

    powershell -ExecutionPolicy Bypass -File .\Phase0-Spike.ps1 -Step Check

## Before you start (2 minutes)
- [x] On the desktop, open Obsidian > Settings > Sync. It should not be connected to any vault. If it is, disconnect it first.
- [ ] Same check on the laptop, before the laptop test.
- [x] Never open the Coppermind-Spike vault in the Obsidian app on a computer that runs Headless Sync.
- [x] Your plan now has a free vault slot, so the spike vault will fit.

## Part A: desktop
1. `-Step Check` installs nothing without asking. It needs Node 22 or newer, and offers to run `npm install -g obsidian-headless`.
2. `-Step Setup` makes the dummy vault, asks you to log in (you type your own password), creates the remote vault with standard encryption, and does the first sync.
3. **Phone:** open Obsidian on the iPhone. Create a NEW vault (not your existing Coppermind) and choose to connect it to the remote vault **Coppermind-Spike** through Sync. Wait for the files to appear.
4. `-Step Run` starts continuous sync and writes `Spike/Heartbeat.md` every minute. Leave that PowerShell window open.

## Part B: tests (tick each one, note the time it took)
- [ ] **T1 Desktop to phone:** the phone's `Spike/Heartbeat.md` keeps updating. Note the delay.
- [ ] **T2 Phone to desktop:** on the phone, add a line to `Spike/Phone Edit.md`. Check the desktop file (`Coppermind-Spike\vault\Spike\Phone Edit.md`). Note the delay.
- [ ] **T3 Locked PC:** press Win+L and leave it locked for at least 30 minutes (an hour is better). During that time, edit `Phone Edit.md` on the phone twice. Unlock and check: did the heartbeat keep updating on the phone, and did both edits arrive on the desktop?
- [ ] **T4 Sleep:** let the desktop go to sleep (or sleep it by hand), wait 10 minutes, wake it. Does the sync resume on its own, or do you have to run `-Step Run` again?
- [ ] **T5 Big file:** `Sources-test/big-6MB.txt` is over the 5 MB limit. Does it show up on the phone? Do the other files still sync normally?
- [ ] **T6 Folders and names:** do `Wiki`, `Perspectives`, `The Tinmind` (with the space) all appear on the phone, and does `Wiki/CRLF Test.md` open normally?

## Part C: laptop (when you are next on it)
5. Copy `Phase0-Spike.ps1` to the laptop. Run `-Step Check`, then `-Step Join`. This logs in, connects to the same remote vault and does one manual sync. That is the prototype of the laptop "Sync now" button.
- [ ] **T7 Two computers:** with the desktop `-Step Run` still going, check that the laptop's pass finished and that `Spike/Edit from <laptop name>.md` appears on the desktop and the phone. Run `-Step Once` on the laptop again after editing on the phone, and note how long a pass takes.
- [ ] **T8 Desktop away:** stop the desktop's Run (Ctrl+C), edit on the phone, then run `-Step Once` on the laptop alone. Does it pick up the phone edit?

## Part D: report back
- Run `-Step Report` on each computer. It writes `phase0-report.txt` in the Coppermind-Spike folder. Send it to me, along with your tick marks and notes for T1 to T8. The report does not contain your login.
- Heads up: Headless Sync saves your Obsidian login as a plain file at `C:\Users\<you>\.obsidian-headless\auth_token`. Anyone who can use your Windows account could use it. The report only says whether the file exists.

## Cleaning up (after the test)
- `-Step Cleanup` on each computer disconnects the spike vault, signs Headless Sync out, and deletes the Coppermind-Spike folder.
- The remote vault itself has to be deleted from your Obsidian account (Sync settings in the app, or your account page on obsidian.md). Delete it on the phone as well.

## What each result decides
- T1/T2 fail or are slow: Headless Sync is out, and we use plain desktop Obsidian on the bridge computer.
- T3 fails: the bridge computer must be left unlocked, or we start it differently.
- T4 fails: we add an auto-restart when the computer wakes.
- T5 breaks other files: the bridge must keep files over 5 MB out of the Mobile vault.
- T7/T8 fail: the laptop button needs another route.
