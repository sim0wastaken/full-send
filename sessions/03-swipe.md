# 03 / “how tf are we supposed to ask our people to swipe on PC”

This was an experiment with a queue of proposed actions. The operator wanted to try something weird without taking away the existing table.

## The original brief

**Redacted**

```text
I want to create a new feature and this is kind of experimental but I would like to make it as disruptive as possible so whatever it takes, let's explore some new angles.

Currently we have the queue of work in [two existing views]. The idea is simple: to have another separate queue of work view, which kind of resembles the Tinder swiping experience, where an administrator can just swipe left or right on the [product]-proposed plans and just approve or discard things in bulk very very easily.

The only thing we need to defend us from is approval fatigue, which is the only real risk here. All of the other things, mechanisms, and dopamine and gratification systems, they are very very nice because it makes going through a lot of work kind of gamified. Yes another important thing is gamification.

This is an experiment. Feel free to try a weird and unexplored angle. I am open to any idea and just ship this as a version on staging that I can see. Don't overwrite anything of the current UI. Just make it like a toggle or opt-in or a new button view or something. Just don't disrupt the current experience but I still want to see it.
```

About 35 minutes later the session reported a green staging deployment. The existing UI was intact. The optional swipe view was there. So far, every easy acceptance criterion had passed.

## The first review

**Verbatim**

```text
idk bro it's literally AI slop which is forbidden here.
it lacks going back, it lacks editing, how tf are we supposed to ask our people to swipe on PC and nothing tells what swiping does in any way.

like please everything about this is horrible and low effort, it's like anthropic literally replaced you with haiku. im sorry for telling this.
```

The actionable part fits on one line. Go back. Edit. Explain the consequences before the gesture. Make the whole interaction work with a mouse.

The next version put labeled decisions on opposite sides, showed a preview while dragging, made the same actions clickable, kept a list of previous cards, and preserved edits while navigating. The agent also built an 11-card synthetic deck. That last move mattered because a live queue can easily contain only one kind of card.

## The second review

**Redacted**

```text
Now find all UI / UX / WCAG / POUR issues like we did in [thread]
```

The audit at 1440 and 390 pixels found a much less obvious problem. A card requiring attention could have both decision controls disabled. It invited the user to go elsewhere to resolve the problem.

**Redacted**

```text
Fix all, including the fact that it says "[decide in conversation]" but opening the conversation drawer shows no further info therefore it's not an added benefit it's just extra steps and it should have never been required to open another drawer on the first place too much because it might break the flow. Only when TRULY required which could be never as well tbh if we can actually use screen real estate efficiently
```

The subsequent staging report says the conversation was moved inline and decisions were possible on the card. The user had already read all the information available. The drawer was sending them on a round trip for no new evidence.

## What I'd put in the next brief

Give the reviewer four cards. One can be approved, one needs an edit, one must never be sent, and one changes while the reviewer is typing. Ask them to explain what each button will do *before* clicking. Have them go back, then forward. Check the draft, the focus position and whether anything went out. Fast approval is a dangerous metric if the person can't tell what they approved.

## From a different UI session

**Redacted**

```text
The "[attach file]" button is in a weird position that is uncomfortable and almost unfindable by users. Please move it in the proper bar in the proper position.

Be tasteful. Maximum correctness on all devices and screens and cases must be maintained.
Be efficient: those two undo/redo buttons can be shown when they are usable, but in this case, they can be slightly collapsed or something idk, that's just one idea because it looks like the tool bar is already full of icons but there might be an even better solution as well
[... cut ...]
```

The second paragraph is a good way to offer an idea without turning your first guess into a requirement. The constraint was discoverability in a full toolbar. Collapsing undo and redo was negotiable.

[Next · Why are all four sessions waiting?](04-release.md)
