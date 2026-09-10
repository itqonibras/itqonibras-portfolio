import { readdir } from "node:fs/promises";
import path from "node:path";

export const runtime = "nodejs";

const projectsDirectory = path.join(
  process.cwd(),
  "public",
  "images",
  "projects",
);

export async function GET() {
  try {
    const projectDirectories = await readdir(projectsDirectory, {
      withFileTypes: true,
    });
    const previewEntries = await Promise.all(
      projectDirectories
        .filter((entry) => entry.isDirectory())
        .map(async (entry) => {
          const directory = path.join(projectsDirectory, entry.name);
          const files = await readdir(directory, { withFileTypes: true });
          const images = files
            .filter(
              (file) =>
                file.isFile() && /\.png$/i.test(file.name),
            )
            .sort((first, second) =>
              first.name.localeCompare(second.name, undefined, {
                numeric: true,
                sensitivity: "base",
              }),
            )
            .map(
              (file) => `/images/projects/${entry.name}/${file.name}`,
            );

          return [entry.name, images] as const;
        }),
    );

    return Response.json(Object.fromEntries(previewEntries));
  } catch {
    return Response.json({});
  }
}
