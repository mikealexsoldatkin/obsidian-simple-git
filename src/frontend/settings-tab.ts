import { App, PluginSettingTab, Setting, SettingDefinitionItem } from 'obsidian';
import ObsidianSimpleGitPlugin from "../../main";

export interface BranchTypeOption {
	value: string;
	label: string;
}

export interface ObsidianSimpleGitPluginSettingsInterface {
	branchTypes: BranchTypeOption[];
	showCurrentBranch: boolean;
	showStagingTreeOnCommittingUI: boolean;
}

const ADDITIONAL_PATH_KEY = 'additionalPath';

export const DEFAULT_SETTINGS: ObsidianSimpleGitPluginSettingsInterface = {
	branchTypes: [
		{ value: 'docs', label: 'Documentation' },
	],
	showCurrentBranch: true,
	showStagingTreeOnCommittingUI: true,
}

export default class SettingsTab extends PluginSettingTab {
	plugin: ObsidianSimpleGitPlugin;

	constructor(app: App, plugin: ObsidianSimpleGitPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	/** Declarative settings (Obsidian 1.13+): rendered by Obsidian and indexed by the settings search. */
	getSettingDefinitions(): SettingDefinitionItem[] {
		return [
			{
				type: 'group',
				heading: 'Features',
				items: [
					{
						name: 'Show current branch',
						desc: 'Display the current branch name in the status bar',
						control: { type: 'toggle', key: 'showCurrentBranch' },
					},
					{
						name: 'Show staging file tree',
						desc: 'Show the tree of changed files in the commit window when auto staging is off',
						control: { type: 'toggle', key: 'showStagingTreeOnCommittingUI' },
					},
				],
			},
			{
				type: 'list',
				heading: 'Branch types',
				emptyState: 'No branch types',
				items: this.plugin.settings.branchTypes.map((branchType, index) => ({
					id: `branch-type-${index}`,
					name: branchType.label || branchType.value || 'Branch type',
					render: (setting: Setting) => this.renderBranchTypeControls(setting, index),
				})),
				onDelete: (index: number) => {
					void this.removeBranchType(index).then(() => this.update());
				},
				addItem: {
					name: 'Add branch type',
					action: () => {
						void this.addBranchType().then(() => this.update());
					},
				},
			},
			{
				type: 'group',
				heading: 'Environment',
				items: [
					{
						name: 'Path',
						desc: 'Additional PATH (optional)',
						control: { type: 'text', key: ADDITIONAL_PATH_KEY, placeholder: '/opt/homebrew/bin/' },
					},
				],
			},
		];
	}

	getControlValue(key: string): unknown {
		if (key === ADDITIONAL_PATH_KEY) {
			return this.app.loadLocalStorage(ADDITIONAL_PATH_KEY) ?? '';
		}
		return this.plugin.settings[key as keyof ObsidianSimpleGitPluginSettingsInterface];
	}

	async setControlValue(key: string, value: unknown): Promise<void> {
		if (key === ADDITIONAL_PATH_KEY) {
			this.app.saveLocalStorage(ADDITIONAL_PATH_KEY, String(value));
			return;
		}
		if (key === 'showCurrentBranch' || key === 'showStagingTreeOnCommittingUI') {
			this.plugin.settings[key] = Boolean(value);
			await this.plugin.saveSettings();
			this.plugin.updateBranchStatusBar();
		}
	}

	private renderBranchTypeControls(setting: Setting, index: number): void {
		const branchType = this.plugin.settings.branchTypes[index];
		setting
			.addText(text => text
				.setPlaceholder('docs')
				.setValue(branchType.value)
				.onChange(async (value) => {
					this.plugin.settings.branchTypes[index].value = value;
					await this.plugin.saveSettings();
				}))
			.addText(text => text
				.setPlaceholder('Documentation')
				.setValue(branchType.label)
				.onChange(async (value) => {
					this.plugin.settings.branchTypes[index].label = value;
					await this.plugin.saveSettings();
				}));
	}

	private async addBranchType(): Promise<void> {
		this.plugin.settings.branchTypes.push({ value: '', label: '' });
		await this.plugin.saveSettings();
	}

	private async removeBranchType(index: number): Promise<void> {
		this.plugin.settings.branchTypes.splice(index, 1);
		await this.plugin.saveSettings();
	}
}
