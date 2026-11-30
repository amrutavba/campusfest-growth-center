# CampusFest Sponsorship Growth Center
Challenge B · Chennai · Amruta Vijay Bhalerao, IIT Madras

## Link to Dashboard https://campusfest-growth-center-psi-eight.vercel.app/

## Why I picked this
I chose sponsorship over attendee growth because one signed brand can move the target more than hundreds
of registrations, and the dataset let me test which channels actually work. I picked Chennai because
Saarang at IIT Madras shows the city can sustain a big college fest, and our alumni network gives a
natural warm-intro channel.

## What the data told me
After removing duplicate rows, the pattern was hard to ignore. All 24 signed deals came through warm
intros, creator referrals and the inbound form. Cold email, LinkedIn and revival outreach produced
0 signed deals from 136 brands and 322 touches. Another thing I noticed was that "qualified brands" looked
fine against the goal (60 vs 55), but 24 of those 60 were cold brands that never signed. So I decided to
track signed deals and cash, not qualified brands. That is why the strategy is to scale the three channels
that work and stop the one that doesn't.

## My numbers
Base case ₹17.5L, stretch ₹49.6L of cash collected before the festival. The stretch needs more
trusted brands (44 to 96), not better luck. I kept conversion at the 2025 rates, shrunk toward the
pooled rate so that 8 out of 8 doesn't get over-trusted, and I assumed extra brands convert at 85% of that.
The things I couldn't get from the data (how much is paid before the event, the average deal size with
tiered packages) are my assumptions. They're marked in the slides and you can change them in the app.

## The product
- Dashboard: funnel by channel, targets vs actuals, scale/change/stop flags
- Pipeline + tasks: edit a deal's stage or value and everything updates; assign owners and deadlines
- AI Copilot: answers from the live data, shows its calculations, says when the data can't answer,
  and proposes tasks that only get added after I confirm

## How I built it
I used Claude (an AI assistant) to help write the code and prepare the data, and I used the Gemini API
for the in-app chatbot. The strategy, assumptions and thresholds are mine, and I checked the numbers
against the original file myself (24 signed, ₹20.0L cash, 0 of 136 cold). <Add one or two lines on what you
changed or tested yourself, for example: I tested editing deals and reloading, changed an assumption
and checked the base case moved as I expected.>
Tools: Claude, Python/pandas, HTML/JavaScript, GitHub, Vercel, Gemini API.

## What it can't do
The dataset has no cash-received data or channel-level spend, so "paid before the event" is an assumption
and I can't calculate cost per signed deal. Edits are saved in the browser, not shared between users.HTML/JS, Vercel, Gemini API.
