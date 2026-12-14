-- Publish once. Keep sample posts recoverable in the console trash.
do $news$
begin
  if not exists (select from public.articles where slug='rap-rampage-drug-prevention-sierra-leone') then
    insert into public.articles (slug,title,category,excerpt,cover_path,cover_alt,cover_caption,cta_label,cta_href,body,author_name,reading_minutes,featured,published_at,meta_title,meta_description,focus_keyword,keywords,tags,og_image_path,seo_score,noindex)
    values ('rap-rampage-drug-prevention-sierra-leone','How Rap Rampage gives young Sierra Leoneans a voice on drug prevention','Rap Rampage','A verse, a camera and a friend who listens. Young people in Sierra Leone have a part to play in the conversation about substance use, on stage and behind the scenes.',
    '/images/rap-rampage/cypher-06.jpg','A performer holding a microphone in the middle of a Rap Rampage crowd','An outdoor cypher brings performers and listeners together.',
    'Share your idea','/contact',$body$<p>What would you say to a friend who has stopped coming to rehearsals? You could turn that question into the first line of a song. At FutureFlip Multimedia, it gets to the heart of why we put drug prevention on the same stage as young talent through <a href="/rap-rampage">Rap Rampage</a>.</p>
<p>Imagine the opening bars. Two friends used to write together after school. One starts missing sessions. The other hears rumours, opens a group chat and pauses. What happens in the next four lines? That is where a young writer can make a listener think about what they would do.</p>
<h2>Why Rap Rampage starts with a microphone</h2>
<p>Since its launch in 2022, the show has brought young rappers in Sierra Leone into the cypher to perform in front of an audience. A crowd can judge a rhyme in seconds. A good line can stay with someone long after the beat stops.</p>
<p>That is the opportunity we see in music. An artist can write about the pressure to fit in, the fear of losing a friendship or the relief of being asked how things are going. A listener can recognise a situation without anyone having to name a classmate, a neighbour or a family member.</p>
<h2>What listening can change</h2>
<p>In Largo, Kenema District, a young father named Musa shared how substance use had interrupted his education and affected his family. In <a href="https://www.unicef.org/sierraleone/stories/addiction-advocacy-musa-shares-his-story-through-u-report-dialogues">his account published by UNICEF Sierra Leone</a>, he describes meeting a young community advocate and taking part in conversations about recovery. His experience is his own. One lesson for anyone making music about this subject is to give the person at the centre of the story a voice.</p>
<p>For the friend in our opening verse, that might mean putting the phone down, going to see their writing partner and asking privately, “I missed you at practice. Do you want to talk?” Leave space for the answer. If a friend wants help, offer to go with them to a trusted adult or a qualified health worker.</p>
<figure><img src="/images/rap-rampage/studio-desk.jpg" alt="Two studio monitors and a keyboard at the Rap Rampage recording desk" loading="lazy"><figcaption>Behind the scenes at the Rap Rampage studio.</figcaption></figure>
<h2>Try an eight-bar challenge with your friends</h2>
<p>You can try this at a school club, a youth group or your next rehearsal. Start with a fictional situation. Give everyone a job, including the person who would rather stay behind the camera.</p>
<ul><li><strong>Write the verse.</strong> Use four bars to show a moment of pressure. Use the next four to show one thing a friend could do. Try it in Krio, English or the language you use with your friends.</li>
<li><strong>Build the rhythm.</strong> Clap out a beat or make your own. Try a pause just before the last line. Ask the group which words they remember.</li>
<li><strong>Film two endings.</strong> Record one take where everyone walks away and another where someone stays to listen. Ask permission before filming or sharing. Keep other people’s private experiences out of the video.</li>
<li><strong>Host a listening session.</strong> Play both versions. Ask what felt true, which line sounded judgemental and what the group would change. Then record the verse again.</li></ul>
<h2>Bring your idea to FutureFlip</h2>
<p>Start with a <a href="/watch">Rap Rampage performance</a>. Listen for how the artist draws the crowd in. If editing is your interest, explore <a href="/masterclass">The Skills Advantage</a> and practise cutting a performance to the beat.</p>
<p>Have an idea for a youth-led discussion, a verse or a short film? <a href="/contact">Tell our team</a> what you want to make, who you want to reach and how you would like to get involved. A short outline is enough. Keep names and personal health details private.</p>$body$,'FutureFlip Multimedia',3,true,now(),
    'Rap Rampage and youth drug prevention in Sierra Leone','See how FutureFlip’s Rap Rampage brings drug prevention into music in Sierra Leone, and how young writers, performers and filmmakers can take part.','Rap Rampage',array['Rap Rampage','Sierra Leone','youth drug prevention','FutureFlip Multimedia'],array['Rap Rampage','Youth','Sierra Leone'],'/images/rap-rampage/cypher-06.jpg',100,false);
    update public.articles set deleted_at=now(),featured=false where deleted_at is null and slug in (
      'how-rap-rampage-gives-young-artists-a-stage',
      'meet-the-first-three-rap-rampage-champions',
      'what-you-learn-in-the-skills-advantage-masterclass',
      'what-dance-plus-is-building-for-dancers'
    );
  end if;
end $news$;
