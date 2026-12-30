import { Fragment } from 'react';
import { Toolbar, ToolbarHeading } from '@/layouts/demo1/components/toolbar';
import { Sparkles, Store } from 'lucide-react';
import { useAuth } from '@/providers/auth-provider';
import { Container } from '@/components/common/container';
import { Demo1LightSidebarContent } from '.';

export function Demo1LightSidebarPage() {
  const { user } = useAuth();
  const firstName = user?.firstName || '';
  const lastName = user?.lastName || user?.lastname || '';
  const userName = [firstName, lastName].filter(Boolean).join(' ') || 'there';

  return (
    <Fragment>
      <Container>
        <Toolbar>
          <ToolbarHeading title="Welcome" description="" />
        </Toolbar>

        <div style={{ padding: '0 16px 0 16px' }}>
          <div
            style={{
              background:
                'linear-gradient(135deg, #1A1814 0%, #3A2F1F 60%, #5C4630 100%)',
              color: '#fff',
              padding: '28px 32px',
              borderRadius: '16px',
              boxShadow: '0 10px 20px -5px rgba(0, 0, 0, 0.25)',
              position: 'relative',
              overflow: 'hidden',
              width: '100%',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: '-50%',
                left: '-50%',
                width: '40%',
                height: '250%',
                background:
                  'linear-gradient(120deg, rgba(255,255,255,0.13) 0%, rgba(255,255,255,0) 100%)',
                transform: 'rotate(25deg)',
                pointerEvents: 'none',
              }}
            />

            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '20px',
                flexWrap: 'wrap',
              }}
            >
              <div
                style={{
                  background: 'rgba(255,255,255,0.15)',
                  backdropFilter: 'blur(10px)',
                  padding: '14px',
                  borderRadius: '14px',
                  flexShrink: 0,
                }}
              >
                <Store size={42} color="#fff" />
              </div>

              <div style={{ flex: 1, minWidth: '280px' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    marginBottom: '8px',
                  }}
                >
                  👋
                  <span
                    style={{
                      color: '#C8B89A',
                      fontSize: '13px',
                      fontWeight: 600,
                      letterSpacing: '1px',
                      textTransform: 'uppercase',
                    }}
                  >
                    HELLO, {userName.toUpperCase()}
                  </span>
                </div>

                <h4
                  style={{
                    fontSize: '26px',
                    fontWeight: 700,
                    lineHeight: '1.15',
                    margin: '0 0 10px 0',
                  }}
                >
                  Welcome to Master
                </h4>

                {/* <p
                  style={{
                    fontSize: '15.5px',
                    color: '#EDE5D8',
                    lineHeight: '1.5',
                    margin: '0',
                  }}
                >
                  Master to be – always.
                </p> */}
              </div>
            </div>
          </div>
        </div>
      </Container>

      <Container>
        <Demo1LightSidebarContent />
      </Container>
    </Fragment>
  );
}
