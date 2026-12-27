# Concept: plan once, then let a queue run it

This project combines two ideas. The queue comes from Ian Johnson's [Your queue is your agentic SDLC](https://blog.tacoda.dev/your-queue-is-your-agentic-sdlc-2a89b2aa5332). The agents and the steps inside each ticket come from [nWave](https://nwave.ai). This page explains the result in our own words. Read the article for the original argument.

## The problem with an orchestrator

A common way to deliver a feature with agents is to put one agent in charge. It splits the work, hands out the parts, watches progress and combines the results.

That agent coordinates by guessing. It can repeat finished work, stop too early, or report something as done when it is not. The same request can play out differently each time, and every coordination step costs tokens.

Only the first of its jobs, splitting the work, needs a model. The rest is ordinary scheduling.

## Three stages

**1. Planner.** One session of nWave's product owner agent reads your description and your repository. It returns tickets as structured data: an id, a size, dependencies, a request, and steps a person can follow to verify it. It also lists what it had to assume. Then the session ends. It never sees the queue run.

The script checks the plan before anything is built: ids are safe and new, there are not too many tickets, and each ticket depends only on earlier ones, so a cycle is impossible. An invalid plan goes back once with the reasons.

**2. Queue.** The script runs the tickets in dependency order. No model takes part in that choice. Each ticket gets one session:

```mermaid
flowchart LR
  build[nw-dynamic session<br/>on Haiku] --> done{Committed?<br/>Handoff recorded?<br/>CHECK passes?}
  done -->|yes| land[Land on queue branch]
  done -->|no, with the reason| build
```

The session runs `/nw-dynamic auto`. It takes the ticket through nWave's steps: tests that state the promise and are seen failing first, then design for larger tickets, implementation, self-review and handoff. Inside the session, nWave starts an agent that does the work. So there is a small amount of coordination inside a ticket, but none between tickets.

After three refused attempts the ticket is blocked. Tickets that need it wait. The others continue.

**3. Verification by a person.** You get one branch and one report. The report shows the planner's steps for checking each ticket, its assumptions, and whether the run is complete. You accept or reject the result as a whole.

## What replaces the approvals

There are no approvals between your description and the result. The gates remain:

- An **approval** asks a person whether to continue.
- A **gate** tests whether the work meets a condition.

Gates catch work that is broken or incomplete. They do not catch a plan that misread you. Nobody approves the plan, so a wrong assumption is built before you see it. That is the main trade-off of this design. Three things limit it: a clear description, a small budget, and the list of assumptions at the top of the report. **Read that list first.**

## Why one cheap session per ticket

An earlier version used Opus and separate reviewer sessions, at least four sessions per ticket. It was careful, slow and expensive: about $23 to $37 per ticket for a small game. The [example](../examples/tiktaktoe) has the figures. The current version trades some of that scrutiny for speed and cost, and relies more on your check command and on your verification. For risky work, set `MODEL=opus` and review the branch closely.

## Where this differs from the article

| Topic | Article | This project |
|---|---|---|
| Plan | An agent drafts it, a person details and reads it | An agent writes it, a script validates it |
| Starting jobs | The author starts each job by hand | Every ready ticket starts automatically |
| Parallel work | Independent jobs run side by side, one PR each | One ticket at a time |
| Final merge | Never fully automatic | Always done by a person |
| Queue engine | iii, with a state store and FIFO queues | Folders and git |

The article describes full automation as something to earn step by step, and its author has not switched it on. nWave's own material also describes a person at every stage. Running unattended from plan to result is this project's choice, not a recommendation from either. Build trust with small, low-risk work first.

## Why one ticket at a time

Each ticket starts from the accepted result of the one before it. There are no merge conflicts between tickets, and the last ticket's check covers everything that landed. It is slower. Add parallel runs when waiting becomes the real problem, not before.

## Writing a good description

Nobody can answer the planner's questions, so say what matters:

- who it is for and what they will be able to do
- one or two concrete examples, with input and output
- what must not change
- what is out of scope
