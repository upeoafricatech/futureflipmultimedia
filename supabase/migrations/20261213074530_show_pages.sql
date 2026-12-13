-- One atomic publication per show. Seasons travel with their page so a new
-- schedule, prize and roster cannot go live in separate requests.
create table public.show_pages (
  slug text primary key check (slug in ('rap-rampage','dance-plus')),
  revision integer not null default 1 check (revision > 0),
  has_draft boolean not null default false,
  draft jsonb check (jsonb_typeof(draft) = 'object'),
  published jsonb not null check (jsonb_typeof(published) = 'object'),
  published_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null,
  constraint cleared_roster check (slug <> 'dance-plus' or (
    jsonb_array_length(published #> '{schedule,seasons}') = 1 and
    not jsonb_path_exists(published, '$.schedule.seasons[*].contestants[*] ? (!(exists (@.published)) || !(exists (@.consent)) || @.published != true || @.consent != true)')
  ))
);
alter table public.show_pages enable row level security;
revoke all on public.show_pages from anon, authenticated;
grant select, update (revision, has_draft, draft, published, published_at, updated_by)
  on public.show_pages to authenticated;
create policy show_editor_read on public.show_pages for select to authenticated
  using ((select public.can_edit()));
create policy show_editor_update on public.show_pages for update to authenticated
  using ((select public.can_edit())) with check ((select public.can_edit()) and updated_by = (select auth.uid()));

create function public.published_show(show_slug text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select published from public.show_pages where slug = show_slug
$$;
revoke all on function public.published_show(text) from public;
grant execute on function public.published_show(text) to anon, authenticated, service_role;

insert into public.show_pages (slug,published) values
('rap-rampage', $page${
  "hero": {
    "title": "Rap Rampage",
    "description": "Empowering Sierra Leone’s youth through music, and using the mic to fight drug abuse.",
    "imageSrc": "/images/rap-rampage/hero-collage.png",
    "imageAlt": "Rap Rampage moments: stage, crowd and artists",
    "primaryLabel": "Watch on YouTube",
    "secondaryLabel": "Listen on Audiomack",
    "seoDescription": "A Freetown rap competition using music to confront drug abuse. On Slik TV and Epic Radio since 2022, now in Season 4. Winning prize Le 100,000.",
    "youtube": "https://www.youtube.com/channel/UCYjsXDtpT_3sbc4yf3Nv-RA",
    "audiomack": "https://audiomack.com/raprampagearmy"
  },
  "about": {
    "title": "About the show",
    "introduction": "Rap Rampage is a dynamic rapping competition created to **empower young people** in Sierra Leone through music, while confronting one of the country’s most serious social issues: **drug abuse**. Launched in 2022, the show is now in its **fourth season** and has grown from a local competition into a platform that reaches audiences across television, radio and social media.",
    "background": "With drug abuse a growing concern among young people, Rap Rampage uses **music as a tool for change**. Contestants bring their stories, talent and energy to the stage, and audiences are reminded that creativity and **healthy choices** go hand in hand."
  },
  "impact": {
    "pull": "For four years, Rap Rampage has been more than a competition.",
    "support": "It has been a space where young people are heard, supported and given a real chance to grow.",
    "facts": [
      {
        "value": "2022",
        "label": "Year launched",
        "accent": false
      },
      {
        "value": "4 years",
        "label": "Of youth impact",
        "accent": false
      },
      {
        "value": "Twice a week",
        "label": "One-hour show",
        "accent": false
      },
      {
        "value": "Le 100,000",
        "label": "Winning prize",
        "accent": true
      }
    ],
    "items": [
      {
        "title": "A creative platform",
        "body": "Since 2022, Rap Rampage has given young people a space to express themselves, develop their talent and build community.",
        "image": "/images/rap-rampage/cypher-03.jpg",
        "imageAlt": "Young people gathered at the Rap Rampage cypher"
      },
      {
        "title": "Careers launched",
        "body": "Many participants have started music careers, gaining exposure, mentorship and networking opportunities in the industry.",
        "image": "/images/rap-rampage/spiff-apiff-1.jpg",
        "imageAlt": "Spiff Apiff"
      },
      {
        "title": "Awareness raised",
        "body": "Beyond the competition, the show has raised awareness of the dangers of drug abuse and inspired healthier life choices.",
        "image": "/images/rap-rampage/cypher-05.jpg",
        "imageAlt": "Fans holding messages at the Rap Rampage cypher"
      }
    ],
    "prize": "Every season of Rap Rampage ends with a winner who takes home Le 100,000. The prize is more than money: past winners have seen their lives change both financially and in their careers, helped by the exposure and connections that come with winning on a platform of this reach."
  },
  "achievements": {
    "title": "Beyond giving young people a stage to shine",
    "description": "A stage gets them heard. A studio they can use gets the song finished, and the training around it can become paid work. That is the part of Rap Rampage a partner can stand behind.",
    "studioTitle": "Music produced without the studio bill",
    "studioLead": "Young artists write, record and produce here, on monitors, a MIDI keyboard and production software, instead of paying for a session they cannot afford. A verse can leave this room as a finished record.",
    "studioPhotos": [
      {
        "src": "/images/rap-rampage/studio-desk.jpg",
        "alt": "Studio monitors, a screen and a MIDI keyboard in the Rap Rampage studio"
      },
      {
        "src": "/images/rap-rampage/studio-room.jpg",
        "alt": "The Rap Rampage studio room"
      },
      {
        "src": "/images/rap-rampage/studio-booth.jpg",
        "alt": "Recording desk and monitors in the Rap Rampage studio"
      },
      {
        "src": "/images/rap-rampage/studio-keyboard.jpg",
        "alt": "MIDI keyboard and studio monitors in the Rap Rampage studio"
      }
    ],
    "achievements": [
      {
        "title": "Youths once written off, now heard",
        "body": "These are young people who had already been called wayward and dangerous. A mic and a stage that expects something of them changes that, for the artist and for the city watching.",
        "image": "/images/rap-rampage/korvayah-1.jpg",
        "imageAlt": "Korvayah"
      },
      {
        "title": "Drug and substance abuse faced in the community",
        "body": "The cypher takes the battles to the community, where MCs, hosts and fans meet on location. The music carries a plain warning about drug abuse to the people who need it.",
        "image": "/images/rap-rampage/cypher-04.jpg",
        "imageAlt": "The Rap Rampage cypher crowd"
      },
      {
        "title": "Young talent on television, radio and social",
        "body": "A one-hour show, twice a week, on Slik TV, Epic Radio, and the official YouTube, Facebook and TikTok pages. It is airtime a young artist in Freetown cannot buy alone.",
        "image": "/images/rap-rampage/cypher-presenters.jpg",
        "imageAlt": "Rap Rampage presenters Ibrahim Bobson Dumbuya and Nyamakoro Marrah"
      },
      {
        "title": "Lives changed in money and career",
        "body": "The champion takes home Le 100,000. Ray Boy Blu, Korvayah and Spiff Apiff then kept going, with records and work under the Rap Rampage name. The prize opens the door. The platform is what they walk through.",
        "image": "/images/rap-rampage/ray-boy-blu-1.jpg",
        "imageAlt": "Ray Boy Blu"
      },
      {
        "title": "Training turned into paid work",
        "body": "Beside the music they learn mixing and mastering, photography, video, sound engineering and TV presenting. When the training is done, the studio can hire them, so a passion has a way to become a livelihood.",
        "image": "/images/rap-rampage/studio-desk.jpg",
        "imageAlt": "Studio monitors, a screen and a MIDI keyboard in the Rap Rampage studio"
      }
    ]
  },
  "winners": {
    "title": "Seasons and winners",
    "description": "Rap Rampage has crowned a new champion each season, and each winner has carried the Rap Rampage name into a growing music career.",
    "vote": {
      "label": "Vote",
      "href": "/vote"
    },
    "seasons": [
      {
        "label": "Season 1",
        "pending": false,
        "name": "Ray Boy Blu",
        "season": "Season 1 champion",
        "bio": "Celebrated as the champion of Rap Rampage Season One, Ray Boy Blu is a Freetown rapper who has continued to build his career under FutureFlip Multimedia. He has released music including “Eyes on the Bag” and a “Freetown to You” freestyle, and features on the Rap Rampage ARMY tracks.",
        "photos": [
          {
            "src": "/images/rap-rampage/ray-boy-blu-1.jpg",
            "alt": "Ray Boy Blu"
          },
          {
            "src": "/images/rap-rampage/ray-boy-blu-2.jpg",
            "alt": "Ray Boy Blu"
          },
          {
            "src": "/images/rap-rampage/ray-boy-blu-3.jpg",
            "alt": "Ray Boy Blu"
          },
          {
            "src": "/images/rap-rampage/ray-boy-blu-4.jpg",
            "alt": "Ray Boy Blu"
          }
        ],
        "songs": [
          {
            "title": "Eyes on the Bag",
            "detail": ""
          },
          {
            "title": "Freetown to You",
            "detail": "Freestyle"
          }
        ],
        "songsNote": "",
        "links": [
          {
            "label": "Listen on Audiomack",
            "href": "https://audiomack.com/ray-boy-blu-official"
          },
          {
            "label": "Watch “Hog Don Born”",
            "href": "https://www.youtube.com/watch?v=JliTptW6Sl0"
          }
        ]
      },
      {
        "label": "Season 2",
        "pending": false,
        "name": "Korvayah",
        "season": "Season 2 champion",
        "bio": "Born Prinze Korvayah Sesay and previously known as ICE, Korvayah rose to prominence as the champion of Rap Rampage 2.0. He built a name as a relentless battle rapper on AYV Cypher and is the voice behind the hit “Aberdeen Roundabout”.",
        "photos": [
          {
            "src": "/images/rap-rampage/korvayah-1.jpg",
            "alt": "Korvayah"
          },
          {
            "src": "/images/rap-rampage/korvayah-2.jpg",
            "alt": "Korvayah"
          },
          {
            "src": "/images/rap-rampage/korvayah-3.jpg",
            "alt": "Korvayah"
          }
        ],
        "songs": [
          {
            "title": "Aberdeen Roundabout",
            "detail": ""
          },
          {
            "title": "Hog Don Born",
            "detail": "With Ray Boy Blu"
          }
        ],
        "songsNote": "",
        "links": [
          {
            "label": "Watch “Hog Don Born”",
            "href": "https://www.youtube.com/watch?v=JliTptW6Sl0"
          }
        ]
      },
      {
        "label": "Season 3",
        "pending": false,
        "name": "Spiff Apiff",
        "season": "Season 3 champion",
        "bio": "Spiff Apiff was crowned champion of Rap Rampage 3.0, joining Ray Boy Blu and Korvayah as part of the show’s line-up of title holders. Follow his journey on the official Rap Rampage pages.",
        "photos": [
          {
            "src": "/images/rap-rampage/spiff-apiff-1.jpg",
            "alt": "Spiff Apiff"
          },
          {
            "src": "/images/rap-rampage/spiff-apiff-2.jpg",
            "alt": "Spiff Apiff"
          }
        ],
        "songs": [],
        "songsNote": "Songs to be announced.",
        "links": [
          {
            "label": "Watch on YouTube",
            "href": "https://www.youtube.com/channel/UCYjsXDtpT_3sbc4yf3Nv-RA"
          },
          {
            "label": "Open Facebook",
            "href": "https://www.facebook.com/rampagesl"
          },
          {
            "label": "Open TikTok",
            "href": "https://www.tiktok.com/@rap_rampage"
          }
        ]
      },
      {
        "label": "Season 4",
        "pending": true,
        "name": "Season 4",
        "season": "Champion to be announced",
        "bio": "The finale date and the contestant list are to be announced.",
        "photos": [],
        "songs": [],
        "songsNote": "",
        "links": []
      }
    ]
  },
  "army": {
    "title": "Rap Rampage ARMY",
    "description": "The Rap Rampage ARMY is a collective of elite rappers who emerged as finalists in Seasons 1 and 2. Formed to promote and celebrate these standout MCs, the ARMY stands for unity, lyrical excellence and the relentless spirit of the culture. Its members defend and uplift the Rap Rampage brand on stage, online and in the streets, and have released collaborations such as “All Game Final” and “7 Kings”.",
    "releases": [
      {
        "platform": "YouTube",
        "title": "“All Game Final”",
        "href": "https://www.youtube.com/watch?v=p2S98wf2ZYE",
        "cta": "Watch on YouTube"
      },
      {
        "platform": "Audiomack",
        "title": "Rap Rampage ARMY",
        "href": "https://audiomack.com/raprampagearmy",
        "cta": "Listen on Audiomack"
      }
    ],
    "members": [
      {
        "name": "Amazing",
        "role": "Rap Rampage ARMY finalist",
        "mark": "A",
        "image": ""
      },
      {
        "name": "OG Too Sweet",
        "role": "Rap Rampage ARMY finalist",
        "mark": "OT",
        "image": ""
      },
      {
        "name": "Dhopest Rankin",
        "role": "Rap Rampage ARMY finalist",
        "mark": "DR",
        "image": ""
      },
      {
        "name": "1 King Komeh",
        "role": "Rap Rampage ARMY finalist",
        "mark": "1K",
        "image": ""
      }
    ],
    "feature": {
      "label": "Meet the champions",
      "href": "/rap-rampage#seasons",
      "before": "Ray Boy Blu features on the Rap Rampage ARMY tracks."
    }
  },
  "gallery": {
    "title": "Rap Rampage in action",
    "description": "From the cypher battles to the crowd, this is Rap Rampage on the ground. The Rap Rampage Cypher takes the competition into the community, where MCs, hosts and fans come together on location. Pictured with the mics: Rap Rampage presenters Ibrahim Bobson Dumbuya and Nyamakoro Marrah.",
    "photos": [
      {
        "src": "/images/rap-rampage/cypher-presenters.jpg",
        "alt": "Rap Rampage presenters Ibrahim Bobson Dumbuya and Nyamakoro Marrah"
      },
      {
        "src": "/images/rap-rampage/cypher-02.jpg",
        "alt": "Rap Rampage cypher"
      },
      {
        "src": "/images/rap-rampage/cypher-03.jpg",
        "alt": "Rap Rampage cypher"
      },
      {
        "src": "/images/rap-rampage/cypher-04.jpg",
        "alt": "Rap Rampage cypher"
      },
      {
        "src": "/images/rap-rampage/cypher-05.jpg",
        "alt": "Rap Rampage cypher"
      },
      {
        "src": "/images/rap-rampage/cypher-06.jpg",
        "alt": "Rap Rampage cypher"
      },
      {
        "src": "/images/rap-rampage/cypher-07.jpg",
        "alt": "Rap Rampage cypher"
      },
      {
        "src": "/images/rap-rampage/cypher-08.jpg",
        "alt": "Rap Rampage cypher"
      }
    ]
  },
  "watch": {
    "title": "Watch and stream",
    "description": "Rap Rampage airs as a one-hour show twice a week on Slik TV and Epic Radio in Freetown, and is streamed live on the official YouTube, Facebook and TikTok pages. It is also shared on partner stations’ pages.",
    "videos": []
  },
  "join": {
    "title": "Get involved in Rap Rampage",
    "description": "Ask how to compete or explore a partnership with the show.",
    "artworkSrc": "/images/rap-rampage/partnership.png",
    "primary": {
      "label": "Ask about competing",
      "href": "/contact?reason=Rap%20Rampage#contact-form"
    },
    "secondary": {
      "label": "Partner with us",
      "href": "/partners"
    }
  }
}$page$::jsonb),
('dance-plus', $page${
  "hero": {
    "title": "Dance Plus",
    "description": "A dance competition for solo dancers and teams across Sierra Leone, presented by FutureFlip Multimedia and Rap Rampage.",
    "imageSrc": "/images/dance-plus/hero-collage.png",
    "imageAlt": "Dance Plus artwork featuring three dancers in gold, white and violet",
    "primaryLabel": "Season schedule",
    "secondaryLabel": "See contestants",
    "seoDescription": "A dance competition for solo dancers and teams across Sierra Leone, presented by FutureFlip Multimedia and Rap Rampage."
  },
  "about": {
    "title": "About the show",
    "introduction": "From the first audition to the final performance, **Dance Plus** gives young dancers a chance to perform their own choreography in front of an audience. Rehearsals build the timing, discipline and teamwork it takes to move as a crew.",
    "background": "Behind the scenes, choreographers, producers, videographers and technical crews bring each routine to television. Rehearsal footage and interviews give audiences a chance to get to know the dancers before they take the stage."
  },
  "schedule": {
    "seasons": [
      {
        "label": "2026/27 season schedule",
        "description": "Follow the solo dancers and teams from their opening performances in October through the competition rounds to Awards Night in February.",
        "prizeLabel": "Winning prize",
        "prizeAmount": "Le 30,000",
        "prizeNote": "Presented to the winner on Awards Night",
        "stages": [
          {
            "title": "Preparation",
            "when": "October",
            "detail": "Finalise rules, budget, production plan and partnerships.",
            "startsOn": "",
            "endsOn": ""
          },
          {
            "title": "Opening performances",
            "when": "October to November",
            "detail": "Dancers and teams take the stage as the competition begins.",
            "startsOn": "",
            "endsOn": ""
          },
          {
            "title": "Competition rounds",
            "when": "December to January",
            "detail": "The competition continues through December and January.",
            "startsOn": "",
            "endsOn": ""
          },
          {
            "title": "Awards Night",
            "when": "February",
            "detail": "The results are announced and the winner receives the prize.",
            "startsOn": "",
            "endsOn": ""
          }
        ],
        "contestantsTitle": "Meet the contestants",
        "contestants": []
      }
    ]
  },
  "follow": {
    "title": "Where to follow Dance Plus",
    "description": "Watch on **Slik TV Channel 37** or tune in to **Epic Radio 99.3 FM**. Follow our channels for audition announcements, rehearsal clips, performance highlights and results.",
    "watch": {
      "label": "Watch on FutureFlip",
      "href": "/watch"
    },
    "youtube": "https://www.youtube.com/channel/UCYjsXDtpT_3sbc4yf3Nv-RA",
    "facebook": "https://www.facebook.com/rampagesl",
    "tiktok": "https://www.tiktok.com/@rap_rampage"
  },
  "join": {
    "title": "Be part of Dance Plus",
    "description": "Explore our classes or ask about auditions.",
    "artworkSrc": "/images/dance-plus/cta-dancer.png",
    "primary": {
      "label": "Explore masterclasses",
      "href": "/masterclass"
    },
    "secondary": {
      "label": "Contact us",
      "href": "/contact?reason=Dance%20Plus#contact-form"
    }
  }
}$page$::jsonb);
