#!/usr/bin/env node

/**
 * Interactive script to help set up MCP server API keys
 * This script will guide you through getting each API key and update mcp.json
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');
const { execSync } = require('child_process');

const MCP_CONFIG_PATH = path.join(process.env.HOME, '.cursor', 'mcp.json');
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

function openBrowser(url) {
  const platform = process.platform;
  let command;
  
  if (platform === 'darwin') {
    command = `open "${url}"`;
  } else if (platform === 'linux') {
    command = `xdg-open "${url}"`;
  } else if (platform === 'win32') {
    command = `start "${url}"`;
  } else {
    return false;
  }
  
  try {
    execSync(command);
    return true;
  } catch (error) {
    return false;
  }
}

async function setupHerokuKey() {
  console.log('\n🔵 HEROKU API KEY SETUP');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('Heroku API Key allows you to manage Heroku apps from Cursor.');
  console.log('\nOptions:');
  console.log('1. Get from Heroku Dashboard (recommended)');
  console.log('2. Generate using Heroku CLI');
  console.log('3. Skip for now');
  
  const choice = await question('\nChoose an option (1-3): ');
  
  if (choice === '1') {
    console.log('\nOpening Heroku Dashboard...');
    openBrowser('https://dashboard.heroku.com/account');
    console.log('\n📋 Steps:');
    console.log('1. Log in to your Heroku account');
    console.log('2. Go to Account Settings');
    console.log('3. Scroll to "API Key" section');
    console.log('4. Click "Reveal"');
    console.log('5. Copy the API key');
    
    const key = await question('\nPaste your Heroku API key (or press Enter to skip): ');
    return key.trim() || null;
  } else if (choice === '2') {
    console.log('\nChecking if Heroku CLI is installed...');
    try {
      execSync('heroku --version', { stdio: 'ignore' });
      console.log('Heroku CLI found!');
      const createAuth = await question('\nGenerate new authorization? (y/n): ');
      if (createAuth.toLowerCase() === 'y') {
        try {
          const output = execSync('heroku authorizations:create --description "Heroku MCP IDE" --json', { encoding: 'utf8' });
          const auth = JSON.parse(output);
          console.log('\n✅ Authorization created!');
          return auth.token;
        } catch (error) {
          console.log('❌ Error creating authorization. Please try the dashboard method.');
          return null;
        }
      }
    } catch (error) {
      console.log('❌ Heroku CLI not found. Please install it or use the dashboard method.');
      console.log('Install: https://devcenter.heroku.com/articles/heroku-cli');
      return null;
    }
  }
  return null;
}

async function setupFirecrawlKey() {
  console.log('\n🟠 FIRECRAWL API KEY SETUP');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('Firecrawl provides web scraping capabilities for DuckDuckGo, Airbnb, etc.');
  console.log('\nOpening Firecrawl signup page...');
  openBrowser('https://www.firecrawl.dev/app/api-keys');
  
  console.log('\n📋 Steps:');
  console.log('1. Sign up or log in to Firecrawl');
  console.log('2. Go to API Keys section');
  console.log('3. Click "Create New Key"');
  console.log('4. Copy the API key');
  
  const key = await question('\nPaste your Firecrawl API key (or press Enter to skip): ');
  return key.trim() || null;
}

async function setupGitHubToken() {
  console.log('\n⚫ GITHUB PERSONAL ACCESS TOKEN SETUP');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('GitHub token allows Cursor to interact with your repositories.');
  console.log('\nOpening GitHub token creation page...');
  openBrowser('https://github.com/settings/tokens/new');
  
  console.log('\n📋 Steps:');
  console.log('1. Fill in token name: "MCP Server Access"');
  console.log('2. Set expiration (90 days, 1 year, or no expiration)');
  console.log('3. Select scopes:');
  console.log('   - ✅ repo (Full control of private repositories)');
  console.log('   - ✅ read:org (Read org and team membership)');
  console.log('   - ✅ read:user (Read user profile data)');
  console.log('4. Click "Generate token"');
  console.log('5. ⚠️  Copy the token IMMEDIATELY (you won\'t see it again!)');
  
  const token = await question('\nPaste your GitHub token (or press Enter to skip): ');
  return token.trim() || null;
}

async function setupBraveKey() {
  console.log('\n🟡 BRAVE SEARCH API KEY SETUP');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('Brave Search API provides search capabilities.');
  console.log('\nOpening Brave Search API page...');
  openBrowser('https://brave.com/search/api/');
  
  console.log('\n📋 Steps:');
  console.log('1. Sign up or log in to Brave Search API');
  console.log('2. Navigate to API Keys section');
  console.log('3. Generate a new API key');
  console.log('4. Copy the API key');
  
  const key = await question('\nPaste your Brave Search API key (or press Enter to skip): ');
  return key.trim() || null;
}

function updateMCPConfig(keys) {
  try {
    let config = {};
    
    // Read existing config if it exists
    if (fs.existsSync(MCP_CONFIG_PATH)) {
      const content = fs.readFileSync(MCP_CONFIG_PATH, 'utf8');
      config = JSON.parse(content);
    } else {
      config = { mcpServers: {} };
    }
    
    // Ensure mcpServers exists
    if (!config.mcpServers) {
      config.mcpServers = {};
    }
    
    // Update Heroku key
    if (keys.heroku && config.mcpServers.heroku) {
      config.mcpServers.heroku.env.HEROKU_API_KEY = keys.heroku;
      console.log('✅ Updated Heroku API key');
    }
    
    // Update Firecrawl key
    if (keys.firecrawl && config.mcpServers.firecrawl) {
      config.mcpServers.firecrawl.env.FIRECRAWL_API_KEY = keys.firecrawl;
      console.log('✅ Updated Firecrawl API key');
    }
    
    // Update GitHub token
    if (keys.github && config.mcpServers.github) {
      config.mcpServers.github.env.GITHUB_PERSONAL_ACCESS_TOKEN = keys.github;
      console.log('✅ Updated GitHub token');
    }
    
    // Update Brave key
    if (keys.brave && config.mcpServers.brave) {
      config.mcpServers.brave.env.BRAVE_API_KEY = keys.brave;
      console.log('✅ Updated Brave Search API key');
    }
    
    // Write updated config
    fs.writeFileSync(MCP_CONFIG_PATH, JSON.stringify(config, null, 2));
    console.log(`\n✅ Configuration saved to: ${MCP_CONFIG_PATH}`);
    console.log('\n⚠️  IMPORTANT: Restart Cursor for changes to take effect!');
    
  } catch (error) {
    console.error('❌ Error updating config:', error.message);
    process.exit(1);
  }
}

async function main() {
  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║     MCP Servers API Keys Setup Assistant                ║');
  console.log('╚═══════════════════════════════════════════════════════════╝');
  console.log('\nThis script will help you set up API keys for your MCP servers.');
  console.log('You can skip any service you don\'t want to configure right now.\n');
  
  const keys = {
    heroku: null,
    firecrawl: null,
    github: null,
    brave: null
  };
  
  // Setup each key
  keys.heroku = await setupHerokuKey();
  keys.firecrawl = await setupFirecrawlKey();
  keys.github = await setupGitHubToken();
  keys.brave = await setupBraveKey();
  
  // Summary
  console.log('\n\n📊 SETUP SUMMARY');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`Heroku:     ${keys.heroku ? '✅ Configured' : '⏭️  Skipped'}`);
  console.log(`Firecrawl:  ${keys.firecrawl ? '✅ Configured' : '⏭️  Skipped'}`);
  console.log(`GitHub:     ${keys.github ? '✅ Configured' : '⏭️  Skipped'}`);
  console.log(`Brave:      ${keys.brave ? '✅ Configured' : '⏭️  Skipped'}`);
  
  const hasAnyKey = Object.values(keys).some(k => k !== null);
  
  if (hasAnyKey) {
    const proceed = await question('\n\nUpdate mcp.json with these keys? (y/n): ');
    if (proceed.toLowerCase() === 'y') {
      updateMCPConfig(keys);
    } else {
      console.log('\n⏭️  Skipped updating config. You can manually update ~/.cursor/mcp.json');
    }
  } else {
    console.log('\n⏭️  No keys were configured. Run this script again when ready!');
  }
  
  rl.close();
}

main().catch(error => {
  console.error('❌ Error:', error);
  rl.close();
  process.exit(1);
});


