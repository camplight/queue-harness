# Concept: the queue is the process

This project is a small implementation of the idea in Ian Johnson's [Your queue is your agentic SDLC](https://blog.tacoda.dev/your-queue-is-your-agentic-sdlc-2a89b2aa5332), using [nWave](https://nwave.ai) for the work inside each job. This page explains the idea in our own words. Read the article for the original argument.

## The problem with an agent in charge

A common way to deliver a feature with agents is to put one agent in charge. It splits the work, hands out the parts and combines the results.

That agent coordinates by guessing. It can repeat finished work, stop too early, or report something as done when it is not. The same request can play out differently each time, and every coordination step costs tokens.

## The alternative

Deciding what runs next does not need a model. Build tools and CI systems have run work in dependency order for decades. So split the responsibilities:

| Question | Answered by |
|---|---|
| What should we build? | A person, in tickets |
| What runs next? | The queue, from the declared dependencies |
| How do we build this ticket? | A model, inside one job |
| Is it done? | Recorded evidence, tests and a separate reviewer |
| Does it ship? | A person |

The model still makes mistakes inside a job. The gates around the job are there to stop those mistakes from landing.

## Two layers

**The outer layer is `queue.sh`.** It is ordinary code. It picks a ticket, creates a worktree, starts sessions, checks the results and moves the ticket. You can read it to know exactly what will happen.

**The inner layer is nWave's dynamic mode.** One session takes one ticket through nWave's steps: oracle (tests that state the promise, seen failing first), design, implementation, self-review and handoff. The size of the ticket decides which steps are due. The `nwstep` tool records each step and refuses incomplete records.

The outer layer does not trust the session's closing message. It reads the `nwstep` record, runs your check command itself and asks a separate session for a review.

## Automatic approval does not mean no gates

Approvals and gates are different things:

- An **approval** asks a person whether to continue.
- A **gate** tests whether the work meets a condition.

This harness removes the approvals between steps and keeps the gates. When a gate refuses the work twice, the ticket stops and waits for a person.

## Where this differs from the article

| Topic | Article | This project |
|---|---|---|
| Starting jobs | The author starts each job by hand | Starts every ready ticket automatically |
| Checkpoints | Eight, each set to ask, hold or auto; all at ask for now | Automatic up to the `queue` branch |
| Parallel work | Independent jobs run side by side, one PR each | One ticket at a time |
| Final merge | Never fully automatic | Always done by a person |
| Queue engine | iii, with a state store and FIFO queues | Folders and git |

The article warns that automatic starts should be earned through evidence. Treat this harness the same way: begin with small, low-risk tickets and read the results closely.

nWave's own material also describes a person at every stage. Running dynamic mode unattended inside a queue is this project's choice, not nWave's recommendation.

## Why one ticket at a time

Running tickets in series means each one starts from the accepted result of the one before it. There are no merge conflicts between tickets and no need to compare which files they touch. It is slower. Add parallel runs when waiting becomes the real problem, not before.

## Writing good tickets

The queue only helps if the tickets are good. A good ticket:

- describes one behaviour that someone can observe
- is small enough to review in one sitting
- names what must not change, if that matters
- lists every ticket it truly depends on, and no others

The session cannot ask you questions. Anything the ticket leaves open, it will decide for you and record.
