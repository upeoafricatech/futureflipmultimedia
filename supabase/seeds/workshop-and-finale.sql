-- Apply after event_announcements. Stable IDs keep future editorial edits intact.
insert into public.masterclasses
  (id, title, topic, summary, format, fee, currency, status, session_url, modules, course_details)
values (
  '9b6675c5-92b1-4e76-9947-1674fd1de674',
  'Cut a performance video to the beat',
  'audio-and-video-editing',
  'Turn three clips of a rehearsal into a short performance video. Practise a cut on movement, carry sound across a change of angle and build a transition into the final beat. Includes two video lessons from StudioBinder on YouTube and a practical edit you can make on a phone.',
  'recorded', 0, 'SLE', 'open', 'https://www.youtube.com/watch?v=FVR8zz8ci2k',
  $modules$[
    {
      "id":"03d54f19-2fc6-4384-afe8-d9ac445a6209",
      "videoId":"TKXBAaQB03U",
      "section":"The final beat",
      "title":"Match the movement across two shots",
      "objective":"Use a visual match to take a viewer from rehearsal to the finished performance.",
      "notes":"Find a shape or movement that appears in two clips, such as a hand lifting a microphone. Pause each clip where the hand reaches the same part of the frame. Join the clips there and play the sequence without sound. Can you still follow the movement?\n\nRestore the audio. Move the join to a strong beat and compare it with your first version. Keep the cut that makes the gesture feel natural. Export a short edit and ask a friend where their eyes went on the last beat.",
      "required":true
    }
  ]$modules$::jsonb,
  $details$
  {
    "teacher":"Video lessons by StudioBinder",
    "level":"Beginner",
    "cover":"/images/rap-rampage/studio-desk.jpg",
    "alt":"The Rap Rampage studio desk",
    "outcomes":"Cut from a wide shot to a close-up on a gesture.\nKeep a continuous audio track through a change of angle.\nFinish your performance edit with a match cut.",
    "prerequisites":"Use a phone or computer with a video editor that can trim clips and separate sound. Record yourself or ask permission before filming a performer. Use audio you own or have permission to use. The tutorials include film excerpts that some viewers may find intense.",
    "intro":{
      "id":"fb4e2281-b32b-4688-a1a5-c2e0c09e37fb",
      "section":"Rhythm and sound",
      "title":"Keep the rhythm when the shot changes",
      "objective":"Cut on an action while the sound of the performance continues.",
      "notes":"Film a simple four-beat movement three times. Try a wide shot, a close-up of the hands and a side view. Clap at the start of each take to help line them up.\n\nKeep the sound of the wide shot and mute the other clips. Cut to the hands halfway through the movement. Slide the edit one frame at a time until the action looks continuous. Now listen with your eyes closed. Does the rhythm break when the angle changes?",
      "required":true
    }
  }$details$::jsonb
) on conflict (id) do nothing;

insert into public.events
  (id, title, slug, category, summary, body, starts_at, venue, cover_path, meta_title, meta_description, published_at)
values (
  'ee73b9dd-fc0d-48d0-a859-06f63f86ed2b',
  'Rap Rampage Season 4 Grand Final 2027',
  'rap-rampage-season-4-grand-final-2027',
  'Rap Rampage',
  'Who will take the Season 4 title? Follow Sierra Leone’s emerging rappers as they prepare for the Rap Rampage Grand Final in 2027.',
  '<p>Rap Rampage gives young artists in Sierra Leone a stage to tell their stories through music. The Season 4 final will bring the competition to a close and decide the next champion.</p><p>The date, venue and finalists will be announced here. In the meantime, <a href="/rap-rampage">explore Rap Rampage</a> or <a href="/watch">watch performances from the cypher</a>.</p>',
  null, null, '/images/rap-rampage/cypher-presenters.jpg',
  'Rap Rampage Season 4 Grand Final 2027 in Sierra Leone',
  'Follow the Rap Rampage Season 4 Grand Final in 2027. Find updates on the finalists, date and venue from FutureFlip Multimedia in Sierra Leone.',
  now()
) on conflict do nothing;
