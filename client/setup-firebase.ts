import { createUserWithEmailAndPassword, signOut } from "firebase/auth";
import { ref, set, push } from "firebase/database";
import { auth, db } from "@/lib/firebase";

// DEVELOPER-ONLY: Manual data seeding tool
// This function is NOT called automatically and must be manually triggered by a developer
export const setupFirebaseData = async () => {
  console.log("🔥 Manual Firebase Data Seeding (Developer Tool)");
  console.log("⚠️  WARNING: This will create test accounts and sample data");

  try {
    // Create test users for development/testing
    const users = [
      {
        email: "dev@elkrazy.com",
        password: "developer123",
        displayName: "Developer",
        role: "developer",
        bio: "Full-stack developer and founder of El Krazy Editors. Building the future of creative collaboration.",
      },
      {
        email: "admin@elkrazy.com",
        password: "admin123",
        displayName: "Admin User",
        role: "admin",
        bio: "Community administrator ensuring a positive environment for all members.",
      },
      {
        email: "member@elkrazy.com",
        password: "member123",
        displayName: "Active Member",
        role: "member",
        bio: "Creative content creator and active community participant.",
      },
      {
        email: "guest@elkrazy.com",
        password: "guest123",
        displayName: "Guest User",
        role: "guest",
        bio: "New to the community, exploring the platform.",
      },
    ];

    // Create users in Firebase Auth & RDB
    for (const userData of users) {
      try {
        console.log(`Creating user: ${userData.email}`);
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          userData.email,
          userData.password,
        );

        // Store user profile in RDB
        await set(ref(db, `users/${userCredential.user.uid}`), {
          uid: userCredential.user.uid,
          displayName: userData.displayName,
          email: userData.email,
          role: userData.role,
          bio: userData.bio,
          createdAt: new Date().toISOString(),
        });
        console.log(`✅ Created: ${userData.email}`);
      } catch (error: any) {
        if (error.code === "auth/email-already-in-use") {
          console.log(`✅ User already exists: ${userData.email}`);
        } else {
          console.error(`❌ Error creating ${userData.email}:`, error.message);
        }
      }
    }

    // Add sample rules to RDB
    const sampleRules = [
      {
        title: "Be Respectful",
        description:
          "Treat all team members with respect and kindness. No harassment, discrimination, or toxic behavior will be tolerated.",
        category: "behavior",
        severity: "critical",
        createdBy: "system",
        createdByName: "System",
        createdAt: new Date().toISOString(),
      },
      {
        title: "No Spam",
        description:
          "Do not post repetitive, irrelevant, or promotional content. Keep discussions meaningful and on-topic.",
        category: "content",
        severity: "warning",
        createdBy: "system",
        createdByName: "System",
        createdAt: new Date().toISOString(),
      },
      {
        title: "Protect Confidential Information",
        description:
          "Do not share client work, passwords, or sensitive company information outside the team.",
        category: "technical",
        severity: "critical",
        createdBy: "system",
        createdByName: "System",
        createdAt: new Date().toISOString(),
      },
      {
        title: "Use Appropriate Channels",
        description:
          "Post content in the relevant sections. Use events for meetups, posts for updates, and rules for guidelines.",
        category: "general",
        severity: "info",
        createdBy: "system",
        createdByName: "System",
        createdAt: new Date().toISOString(),
      },
    ];

    for (const rule of sampleRules) {
      await push(ref(db, "rules"), rule);
    }
    console.log("✅ Sample rules added");

    // Add sample posts to RDB
    const samplePosts = [
      {
        title: "Welcome to El Krazy Editors!",
        content:
          "We're excited to launch our new collaborative platform! This space is designed for our creative team to share ideas, coordinate projects, and build something amazing together.\n\nFeel free to explore all the features - create posts, join events, and connect with your fellow editors. Let's make magic happen! ✨",
        authorId: "system",
        authorName: "System",
        createdAt: new Date().toISOString(),
        likes: 5,
        comments: 2,
      },
      {
        title: "Platform Features Overview",
        content:
          "Here's what you can do on our platform:\n\n📝 Create and share posts\n📅 Organize and join events\n👥 Browse the team directory\n📋 Review community guidelines\n💬 Real-time chat (coming soon!)\n\nYour role determines what features you can access. Members can create content, admins can manage everything, and guests can explore and view content.",
        authorId: "system",
        authorName: "System",
        createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(), // 1 hour ago
        likes: 3,
        comments: 1,
      },
      {
        title: "First Team Project Kickoff",
        content:
          "Exciting news! We're starting our first collaborative project on the platform. This will be a great opportunity to test all our new features and workflows.\n\nLook out for the project planning event coming up this week. We'll discuss roles, timelines, and creative direction. Can't wait to see what we create together!",
        authorId: "system",
        authorName: "System",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(), // 3 hours ago
        likes: 8,
        comments: 4,
      },
    ];

    for (const post of samplePosts) {
      await push(ref(db, "posts"), post);
    }
    console.log("✅ Sample posts added");

    // Add sample events to RDB
    const sampleEvents = [
      {
        title: "Team Welcome & Platform Tour",
        description:
          "Join us for a comprehensive walkthrough of our new collaboration platform! We'll cover all the features, answer questions, and help everyone get comfortable with the tools.\n\nPerfect for new members and anyone who wants to maximize their platform experience.",
        location: "Virtual Meeting Room",
        dateTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days from now
        maxAttendees: 25,
        organizerId: "system",
        organizerName: "System",
        attendees: {},
        createdAt: new Date().toISOString(),
      },
      {
        title: "Creative Brainstorming Session",
        description:
          "Let's put our creative minds together! This session will focus on generating ideas for upcoming projects and exploring new creative directions.\n\nBring your wildest ideas - no concept is too crazy for El Krazy Editors!",
        location: "Creative Studio A",
        dateTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 1 week from now
        maxAttendees: 15,
        organizerId: "system",
        organizerName: "System",
        attendees: {},
        createdAt: new Date().toISOString(),
      },
      {
        title: "Monthly Team Sync",
        description:
          "Our regular monthly check-in to discuss progress, challenges, and upcoming opportunities. We'll review completed projects and plan for the next month.\n\nAll team members are encouraged to attend and share updates.",
        location: "Conference Room B",
        dateTime: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), // 2 weeks from now
        maxAttendees: 50,
        organizerId: "system",
        organizerName: "System",
        attendees: {},
        createdAt: new Date().toISOString(),
      },
    ];

    for (const event of sampleEvents) {
      await push(ref(db, "events"), event);
    }
    console.log("✅ Sample events added");

    // Sign out after setup
    await signOut(auth);
    console.log("✅ Firebase RDB setup complete!");
    console.log("\n🔑 Login Credentials:");
    console.log("Developer: dev@elkrazy.com / developer123");
    console.log("Admin: admin@elkrazy.com / admin123");
    console.log("Member: member@elkrazy.com / member123");
    console.log("Guest: guest@elkrazy.com / guest123");

    return true;
  } catch (error) {
    console.error("❌ Firebase RDB setup failed:", error);
    return false;
  }
};

// REMOVED: Auto-run setup on app start
// The setup is now ONLY available as a manual developer tool
// To seed data, a developer must explicitly call setupFirebaseData()
