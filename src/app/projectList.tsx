import ProfilePics from "@/components/buttons/profile-pics";
import { ProjectCard } from "@/components/cards/project-card";
import { EditProjectModal } from "@/components/modals/edit-project-modal";
import { NavButton } from "@/components/nav-button";
import { Screen } from "@/components/screen";
import { ThemedText } from "@/components/themed-text";
import { Spacing } from "@/constants/theme";
import { useProfile } from "@/hooks/use-profile";
import { fetchProjectBudget } from "@/lib/budget";
import { useProject } from "@/lib/project-context";

import {
	fetchProjectMembers,
	fetchProjects,
	type Project,
	type ProjectMember,
} from "@/lib/projects";

import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";

type ProjectItem = Project & {
  members: ProjectMember[];
  spent: number | null;
};

export default function ProjectListScreen() {
  const router = useRouter();

  // Hämtar även ID för det aktiva projektet.
  const { projectId, setProjectId } = useProject();

	const { profile } = useProfile();

  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // NYTT: Projektet som användaren vill redigera.
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null,
  );

  useFocusEffect(
    useCallback(() => {
      let active = true;

      setLoading(true);
      setError("");

      async function load() {
        try {
          const projects = await fetchProjects();

          const items = await Promise.all(
            projects.map(async (project) => {
              const [members, budget] = await Promise.all([
                fetchProjectMembers(project.id),
                fetchProjectBudget(project.id),
              ]);

              return {
                ...project,
                members,
                spent: budget.spent - budget.sold,
              };
            }),
          );

          if (active) setProjects(items);
        } catch (e) {
          if (active) {
            setError(
              (e as { message?: string }).message ??
                "Kunde inte hämta projekten.",
            );
          }
        } finally {
          if (active) setLoading(false);
        }
      }

      void load();

      return () => {
        active = false;
      };
    }, []),
  );

  return (
    <Screen scroll>
			<View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
				<ThemedText type="title" style={{ marginBottom: Spacing.two }}>
        Projekt
      	</ThemedText>

				<ProfilePics
					images={[profile?.pfpUrl ? { uri: profile.pfpUrl } : null]}
					names={[profile?.username]}
					size={44}
					onPress={() => router.push('/profile')}
					accessibilityLabel="Öppna profil"
				/>
			</View>
      

      <NavButton href="/(tabs)/(home)" label="Startsida" />

      {loading ? (
        <ActivityIndicator />
      ) : error ? (
        <Text>{error}</Text>
      ) : projects.length === 0 ? (
        <Text>Inga projekt ännu.</Text>
      ) : (
        projects.map((project) => (
          <ProjectCard
            key={project.id}
            name={project.name}
            image={project.imageUrl ? { uri: project.imageUrl } : null}
            roomCount={project.roomCount}
            bathroomCount={project.bathroomCount}
            spent={project.spent}
            budget={project.budget}
            profileImages={project.members.map((member) =>
              member.imageUrl ? { uri: member.imageUrl } : null,
            )}
            profileNames={project.members.map((member) => member.name)}
            onPress={() => {
              setProjectId(project.id);
              router.navigate("/(tabs)/(home)");
            }}
            // NYTT: Öppnar redigeringsmodalen.
            onMenuPress={() => setSelectedProject(project)}
          />
        ))
      )}

      {/* NYTT: Redigeringsmodal för det valda projektet. */}
      {selectedProject && (
        <EditProjectModal
          key={selectedProject.id}
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          onSaved={(changes) => {
            setProjects((current) =>
              current.map((project) =>
                project.id === selectedProject.id
                  ? { ...project, ...changes }
                  : project,
              ),
            );

            setSelectedProject(null);
          }}
          onDeleted={() => {
            if (projectId === selectedProject.id) {
              setProjectId(null);
            }

            setProjects((current) =>
              current.filter((project) => project.id !== selectedProject.id),
            );

            setSelectedProject(null);
          }}
        />
      )}
    </Screen>
  );
}
