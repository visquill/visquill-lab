import fs from 'fs'
import path from 'path'
import { createRequire } from 'module'
import license, { type Dependency } from 'rollup-plugin-license'

/**
 * third-party.json for the published explorer: the open-source packages, fonts and icons it serves, which
 * visquill.com lists on /open-source.
 *
 * The explorer runs two builds (the app, and the demo bundler's own build of all demos), so each gets
 * `plugin(name)` and both lists are merged into one file, rewritten whenever a build reports. Fonts imported
 * as CSS are invisible to rollup-plugin-license and are added from `cssPackages`. Our own packages
 * (@visquill/*) are not third-party. A package without licence text fails the build.
 */
interface Entry { name: string; version: string; license: string; licenseText: string }

export function thirdPartyList(options: { outFile: string; cssPackages: string[]; packageDir: string }) {
    const lists = new Map<string, Entry[]>()
    const require = createRequire(path.join(options.packageDir, 'package.json'))

    const cssPackages = (): Entry[] => options.cssPackages.map((name) => {
        const dir = path.dirname(require.resolve(`${name}/package.json`))
        const meta = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'))
        return { name, version: meta.version, license: meta.license, licenseText: fs.readFileSync(path.join(dir, 'LICENSE'), 'utf8') }
    })

    const write = () => {
        const merged = new Map<string, Entry>()
        for (const e of [...lists.values()].flat()) merged.set(`${e.name}@${e.version}`, e)
        const entries = [...merged.values()]
        const missing = entries.filter((e) => !e.license || !e.licenseText.trim())
        if (missing.length) {
            throw new Error(`third-party.json: no licence text for ${missing.map((e) => `${e.name}@${e.version}`).join(', ')}`)
        }
        fs.mkdirSync(path.dirname(options.outFile), { recursive: true })
        fs.writeFileSync(options.outFile, JSON.stringify(entries, null, 1))
        console.log(`✅ third-party.json: ${entries.map((e) => e.name).join(', ')}`)
    }

    const plugin = (build: string) => license({
        cwd: options.packageDir,
        thirdParty: {
            includePrivate: false,
            output: (deps: Dependency[]) => {
                const own = deps.filter((d) => !d.name?.startsWith('@visquill/')).map((d) => ({
                    name: d.name ?? '?', version: d.version ?? '?', license: d.license ?? '', licenseText: d.licenseText ?? '',
                }))
                lists.set(build, build === 'app' ? [...own, ...cssPackages()] : own)
                write()
            },
        },
    })

    return { plugin }
}
