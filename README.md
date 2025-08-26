# Compress-Video

A simple tool to compress `.mp4`'s to a specified file size. Useful for uploading videos to sites like discord which have a file size limit.

# Pre-Requisites

1. ffmpeg must be on path.

```
choco install ffmpeg
```

2. Deno must be on path
```
irm https://deno.land/install.ps1 | iex
```

# Add to Right Click in Explorer

1. Clone the project

2. Open `regedit` and go to `HKEY_CLASSES_ROOT\SystemFileAssociations\.mp4\shell`

3. Right click `shell` -> New -> Key -> Name it `Compress Video`

4. Open the key -> double-click (Default) -> set value to `Compress Video`

5. Add a key to `CompressVideo` called `command` -> set value to `"<clone_dir>\Compress.bat" "%1"`. Replace <clone_dir> with the path of the cloned repo.

![](./images/Keys.png)

Once completed, the structure should look like this.

# Usage

![](./images/ContextMenu.png)

You should now be able to right click any `.mp4` file and click compress video.

![](./images/Prompt.png)

Finally just enter the size you want into the terminal and press enter.